import type { AIProvider } from '../providers/ai-provider.interface';
import { groqProvider } from '../providers/groq.provider';
import { geminiProvider } from '../providers/gemini.provider';
import type { GenerationOptions, GenerationResult } from '../types/ai.types';
import crypto from 'crypto';
import { logger } from '@shared/logger';

export class AIGateway {
  private providers: AIProvider[] = [groqProvider, geminiProvider];
  private cache = new Map<string, GenerationResult>();

  private computeHash(prompt: string, options?: GenerationOptions): string {
    const raw = JSON.stringify({ prompt, options });
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  public async generateText(prompt: string, options?: GenerationOptions): Promise<GenerationResult> {
    const cacheKey = this.computeHash(prompt, options);
    if (this.cache.has(cacheKey)) {
      const cachedResult = this.cache.get(cacheKey)!;
      return { ...cachedResult, cached: true };
    }

    let lastError: Error | null = null;

    for (const provider of this.providers) {
      if (!provider.isAvailable()) continue;

      try {
        logger.info(`[AIGateway] Executing generation with provider: ${provider.id}`);
        const result = await provider.generateText(prompt, options);
        this.cache.set(cacheKey, result);
        return result;
      } catch (err: any) {
        logger.warn(`[AIGateway] Provider ${provider.id} failed: ${err.message}. Triggering fallback...`);
        lastError = err;
      }
    }

    throw lastError || new Error('All AI Providers failed to respond');
  }

  public getAvailableProviders(): Array<{ id: string; name: string; available: boolean }> {
    return this.providers.map((p) => ({
      id: p.id,
      name: p.name,
      available: p.isAvailable(),
    }));
  }
}

export const aiGateway = new AIGateway();
