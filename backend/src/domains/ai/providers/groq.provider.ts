import Groq from 'groq-sdk';
import { AIProvider } from './ai-provider.interface';
import { logger } from '@shared/logger';

export class GroqProvider implements AIProvider {
  public readonly name = 'groq';
  public readonly model = 'llama-3.3-70b-versatile';
  
  private apiKeys: string[];
  
  // In-memory exhausted keys registry: key -> timestamp when it becomes available
  private static exhaustedKeysRegistry = new Map<string, number>();
  // Client instance cache
  private static clientCache = new Map<string, Groq>();
  // Static counter for round-robin rotation
  private static requestCount = 0;
  // Expiry time (5 minutes)
  private static readonly EXHAUSTED_COOLDOWN_MS = 5 * 60 * 1000;

  constructor(apiKeys: string[] | string) {
    const keys = Array.isArray(apiKeys)
      ? apiKeys
      : (apiKeys || '').split(',').map((k) => k.trim()).filter(Boolean);

    if (keys.length === 0) {
      throw new Error('Groq API keys are not configured');
    }
    this.apiKeys = keys;
  }

  private getAvailableKeys(): { key: string; index: number }[] {
    const now = Date.now();
    return this.apiKeys
      .map((key, index) => ({ key, index }))
      .filter(({ key }) => {
        const exhaustedUntil = GroqProvider.exhaustedKeysRegistry.get(key);
        if (!exhaustedUntil) return true;
        if (now >= exhaustedUntil) {
          GroqProvider.exhaustedKeysRegistry.delete(key);
          return true;
        }
        return false;
      });
  }

  private getClient(apiKey: string): Groq {
    let client = GroqProvider.clientCache.get(apiKey);
    if (!client) {
      client = new Groq({ apiKey });
      GroqProvider.clientCache.set(apiKey, client);
    }
    return client;
  }

  private isRateLimitOrQuotaError(error: any): boolean {
    const status = error.status ?? error.statusCode;
    const name = error.name;
    const msg = error.message || '';
    return (
      status === 429 ||
      name === 'RateLimitError' ||
      /rate limit|quota|limit exceeded/i.test(msg)
    );
  }

  private shouldFailover(error: any): boolean {
    const status = error.status ?? error.statusCode;
    if (status === 429 || status >= 500) return true;
    if (error.name === 'RateLimitError' || error.name === 'APITimeoutError' || error.name === 'AbortError') return true;
    if (error.code && /^(ECONNREFUSED|ENOTFOUND|ETIMEDOUT|ECONNRESET)$/.test(error.code)) return true;
    const msg = error.message || '';
    if (/rate limit|quota|limit exceeded|timeout|timed out/i.test(msg)) return true;
    return false;
  }

  private async executeWithRetry<T>(
    runFn: (groq: Groq) => Promise<T>
  ): Promise<T> {
    const available = this.getAvailableKeys();

    if (available.length === 0) {
      const error = new Error('All Groq API keys are currently rate limited / exhausted.');
      (error as any).statusCode = 429;
      (error as any).code = 'AI_RATE_LIMIT_EXCEEDED';
      throw error;
    }

    const startIdx = GroqProvider.requestCount++ % available.length;
    let lastError: any = null;

    for (let i = 0; i < available.length; i++) {
      const { key, index } = available[(startIdx + i) % available.length];
      const groqClient = this.getClient(key);

      try {
        const result = await runFn(groqClient);

        logger.info('[GroqProvider] Request succeeded', {
          provider: this.name,
          model: this.model,
          keyIndex: index,
        });

        return result;
      } catch (err: any) {
        lastError = err;

        logger.warn(`[GroqProvider] Request failed with key index ${index}`, {
          provider: this.name,
          model: this.model,
          keyIndex: index,
          error: err.message,
        });

        if (this.isRateLimitOrQuotaError(err)) {
          const cooldownUntil = Date.now() + GroqProvider.EXHAUSTED_COOLDOWN_MS;
          GroqProvider.exhaustedKeysRegistry.set(key, cooldownUntil);
          logger.warn(`[GroqProvider] Key index ${index} marked as exhausted until ${new Date(cooldownUntil).toISOString()}`);
        }

        if (!this.shouldFailover(err)) {
          this.handleError(err);
        }
      }
    }

    this.handleError(lastError);
  }

  public async generateText(prompt: string, options?: { maxTokens?: number; temperature?: number; }): Promise<string> {
    return this.executeWithRetry(async (groq) => {
      const response = await groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: this.model,
        max_tokens: options?.maxTokens,
        temperature: options?.temperature,
      }, { timeout: 30000 });

      const text = response.choices[0]?.message?.content;
      if (!text) {
        throw new Error('No suggestions returned by Groq API');
      }
      return text;
    });
  }

  public async generateJSON(prompt: string, options?: { temperature?: number; }): Promise<any> {
    return this.executeWithRetry(async (groq) => {
      const response = await groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: this.model,
        temperature: options?.temperature,
        response_format: { type: 'json_object' },
      }, { timeout: 30000 });

      const text = response.choices[0]?.message?.content;
      if (!text) {
        throw new Error('No JSON returned by Groq API');
      }
      return JSON.parse(text);
    });
  }

  private handleError(error: any): never {
    if (error.name === 'APITimeoutError') {
      const err = new Error('AI service request timed out. Please try again in a few moments.');
      (err as any).statusCode = 504;
      throw err;
    }

    if (error.status) {
      error.statusCode = error.status;
    }

    if (error.status === 429 || error.statusCode === 429 || error.name === 'RateLimitError') {
      error.statusCode = 429;
      error.status = 429;
      error.code = 'AI_RATE_LIMIT_EXCEEDED';
      error.message = 'Daily AI quota exhausted. Please try again later.';
    }
    throw error;
  }
}
