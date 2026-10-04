import { env } from '@config/env';
import { AIProvider } from '../providers/ai-provider.interface';
import { getProviderByName } from '../providers/ai-provider.factory';
import { logger } from '@shared/logger';

// ─── Failure Classification ────────────────────────────────────────────────────

/**
 * Classify an error so the chain can decide whether to attempt a fallback.
 *
 * - `provider_error`    → Infrastructure issue (429, 503, timeout, network).
 *                         Chain SHOULD fall back to next provider.
 *
 * - `validation_error`  → AI returned malformed/invalid data.
 *                         Chain MUST NOT fall back — surface immediately.
 *
 * - `application_error` → Internal logic failure (validator, business rule).
 *                         Chain MUST NOT fall back — surface immediately.
 */
export type FailureType = 'provider_error' | 'validation_error' | 'application_error';

const PROVIDER_ERROR_CODES = new Set([
  'AI_RATE_LIMIT_EXCEEDED',
  'PROVIDER_UNAVAILABLE',
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'ECONNRESET',
  'UND_ERR_CONNECT_TIMEOUT',
]);

const PROVIDER_ERROR_STATUS_CODES = new Set([401, 403, 404, 408, 429, 502, 503, 504]);

export function classifyFailure(error: any): FailureType {
  // Explicit provider codes
  if (error.code && PROVIDER_ERROR_CODES.has(error.code)) {
    return 'provider_error';
  }

  // HTTP status codes indicating infrastructure issues
  const status = error.status ?? error.statusCode;
  if (status && PROVIDER_ERROR_STATUS_CODES.has(status)) {
    return 'provider_error';
  }

  // Timeout errors
  if (
    error.name === 'APITimeoutError' ||
    error.name === 'AbortError' ||
    (error.message && /timed? ?out/i.test(error.message))
  ) {
    return 'provider_error';
  }

  // Network-level errors (no HTTP response)
  if (error.code && /^(ECONNREFUSED|ENOTFOUND|ETIMEDOUT|ECONNRESET)$/.test(error.code)) {
    return 'provider_error';
  }

  // JSON parse failures → the AI returned invalid data, not a provider issue
  if (
    error instanceof SyntaxError ||
    (error.message && /JSON|parse|unexpected token/i.test(error.message))
  ) {
    return 'validation_error';
  }

  // Tailoring validator, schema, or business logic failures
  if (
    error.name === 'ValidationError' ||
    (error.message && /validation|schema|required|invalid response/i.test(error.message))
  ) {
    return 'validation_error';
  }

  // Everything else is treated as an application error
  return 'application_error';
}

// ─── Provider Unavailable Error ────────────────────────────────────────────────

export class AIProviderUnavailableError extends Error {
  public readonly code = 'AI_PROVIDER_UNAVAILABLE';
  public readonly statusCode = 503;

  constructor(primaryName: string, fallbackName: string | null, primaryError: Error, fallbackError?: Error) {
    const fallbackMsg = fallbackName && fallbackError
      ? ` Fallback provider (${fallbackName}) also failed: ${fallbackError.message}.`
      : '';
    super(
      `AI service is temporarily unavailable. Primary provider (${primaryName}) failed: ${primaryError.message}.${fallbackMsg} Please try again later.`
    );
    this.name = 'AIProviderUnavailableError';
  }
}

// ─── Chain Execution Options ───────────────────────────────────────────────────

export interface ChainExecuteOptions {
  /** Human-readable label for structured log output, e.g. 'tailoring.generate' */
  context?: string;
}

export interface ChainResult<T> {
  data: T;
  provider: string;
  model: string;
}

// ─── AI Chain Service ──────────────────────────────────────────────────────────

export class AIChainService {
  private readonly primaryName: string;
  private readonly fallbackName: string;

  constructor() {
    this.primaryName = (env.PRIMARY_AI_PROVIDER || 'groq').toLowerCase();
    this.fallbackName = (env.FALLBACK_AI_PROVIDER || 'groq').toLowerCase();
  }

  /**
   * Execute a provider-dependent callback against the primary provider.
   * If the primary fails with a `provider_error`, automatically retries
   * on the fallback provider.
   *
   * Validation and application errors are re-thrown immediately without
   * attempting the fallback.
   *
   * @param executeFn  Callback receiving an `AIProvider` instance, returning `Promise<T>`.
   * @param options    Optional context label for structured logging.
   */
  public async execute<T>(
    executeFn: (provider: AIProvider) => Promise<T>,
    options?: ChainExecuteOptions
  ): Promise<ChainResult<T>> {
    const ctx = options?.context ?? 'unknown';

    // ── Attempt Primary ──────────────────────────────────────────────────────
    const primary = getProviderByName(this.primaryName);

    logger.info('[AI Provider Chain] Attempting provider', {
      context: ctx,
      provider: primary.name,
      model: primary.model,
    });

    let primaryError: Error;
    try {
      const data = await executeFn(primary);
      logger.info('[AI Provider Chain] Provider succeeded', {
        context: ctx,
        provider: primary.name,
        model: primary.model,
      });
      return { data, provider: primary.name, model: primary.model };
    } catch (err: any) {
      primaryError = err;
      const failureType = classifyFailure(err);

      logger.warn('[AI Provider Chain] Provider failed', {
        context: ctx,
        provider: primary.name,
        failureType,
        errorCode: err.code,
        errorStatus: err.status ?? err.statusCode,
        errorMessage: err.message,
      });

      // Non-provider failures surface immediately — no fallback
      if (failureType !== 'provider_error') {
        logger.error('[AI Provider Chain] Non-provider failure — not attempting fallback', {
          context: ctx,
          failureType,
        });
        throw err;
      }
    }

    // ── Attempt Fallback ─────────────────────────────────────────────────────
    if (this.fallbackName === this.primaryName) {
      throw new AIProviderUnavailableError(primary.name, null, primaryError);
    }

    const fallback = getProviderByName(this.fallbackName);

    logger.warn('[AI Provider Chain] Falling back to secondary provider', {
      context: ctx,
      failedProvider: primary.name,
      fallbackProvider: fallback.name,
      fallbackModel: fallback.model,
    });

    try {
      const data = await executeFn(fallback);
      logger.info('[AI Provider Chain] Fallback provider succeeded', {
        context: ctx,
        provider: fallback.name,
        model: fallback.model,
      });
      return { data, provider: fallback.name, model: fallback.model };
    } catch (fallbackErr: any) {
      const fallbackFailureType = classifyFailure(fallbackErr);

      logger.error('[AI Provider Chain] Fallback provider also failed', {
        context: ctx,
        provider: fallback.name,
        failureType: fallbackFailureType,
        errorCode: fallbackErr.code,
        errorStatus: fallbackErr.status ?? fallbackErr.statusCode,
        errorMessage: fallbackErr.message,
      });

      // If the fallback itself had a non-provider error, surface it directly
      if (fallbackFailureType !== 'provider_error') {
        throw fallbackErr;
      }

      // Both providers have infrastructure failures
      throw new AIProviderUnavailableError(primary.name, fallback.name, primaryError, fallbackErr);
    }
  }
}

export const aiChainService = new AIChainService();
export default aiChainService;
