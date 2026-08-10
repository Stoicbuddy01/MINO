import { env } from '@config/env';
import { AIProvider } from './ai-provider.interface';
import { GroqProvider } from './groq.provider';
import { GeminiProvider } from './gemini.provider';

// ─── Singleton cache for the legacy getAIProvider() ───────────────────────────
let providerInstance: AIProvider | null = null;

// ─── Per-name cache for getProviderByName() ───────────────────────────────────
const namedProviders = new Map<string, AIProvider>();

/**
 * Returns a strongly-typed AIProvider instance by provider name.
 * Results are cached per name so providers are only instantiated once.
 *
 * Supported names: 'groq' | 'gemini'
 */
export const getProviderByName = (providerName: string): AIProvider => {
  const name = providerName.toLowerCase().trim();

  if (namedProviders.has(name)) {
    return namedProviders.get(name)!;
  }

  let provider: AIProvider;

  if (name === 'groq') {
    if (!env.GROQ_API_KEYS || env.GROQ_API_KEYS.length === 0) {
      throw new Error('[AI Factory] GROQ_API_KEYS is not configured');
    }
    provider = new GroqProvider(env.GROQ_API_KEYS);
  } else if (name === 'gemini') {
    if (!env.GEMINI_API_KEY) {
      throw new Error('[AI Factory] GEMINI_API_KEY is not configured');
    }
    provider = new GeminiProvider(env.GEMINI_API_KEY);
  } else {
    throw new Error(`[AI Factory] Unknown provider: "${providerName}". Supported: groq, gemini`);
  }

  namedProviders.set(name, provider);
  console.log(`[AI Factory] Initialized provider: ${name}`);
  return provider;
};

/**
 * Legacy singleton accessor — reads AI_PROVIDER env var.
 * Kept for backward compatibility with existing consumers (ai.service.ts, etc.)
 */
export const getAIProvider = (): AIProvider => {
  if (providerInstance) {
    return providerInstance;
  }

  const providerName = env.AI_PROVIDER?.toLowerCase() || 'groq';
  providerInstance = getProviderByName(providerName);
  return providerInstance;
};
