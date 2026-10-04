import { env } from '@config/env';
import * as crypto from 'crypto';
import { AICache } from '../models/AICache';
import { aiUsageService } from './ai-usage.service';
import { rewritePrompt } from '../prompts/rewrite.prompt';
import { clarityPrompt } from '../prompts/clarity.prompt';
import { quantifyPrompt } from '../prompts/quantify.prompt';
import { technicalPrompt } from '../prompts/technical.prompt';
import { leadershipPrompt } from '../prompts/leadership.prompt';
import { shortenPrompt } from '../prompts/shorten.prompt';
import { getAIProvider } from '../providers/ai-provider.factory';
import { aiChainService } from './ai-chain.service';
export class AIService {
  private stats = {
    cacheHitCount: 0,
    cacheMissCount: 0,
    aiCallCount: 0,
    totalResponseTimeMs: 0,
  };

  public getAuditReport() {
    const provider = getAIProvider();
    return {
      provider: provider.name,
      cacheHitCount: this.stats.cacheHitCount,
      cacheMissCount: this.stats.cacheMissCount,
      aiCallCount: this.stats.aiCallCount,
      averageResponseTimeMs: this.stats.aiCallCount > 0
        ? Math.round(this.stats.totalResponseTimeMs / this.stats.aiCallCount)
        : 0,
    };
  }

  /**
   * Generates a single high-quality bullet suggestion using the configured AI provider
   */
  public async improveBullet(
    bullet: string,
    mode: string,
    type: 'bullet' | 'summary' | 'project' | 'achievement' = 'bullet',
    userId?: string
  ): Promise<string> {
    // Cache lookup
    let hash = '';
    try {
      hash = crypto.createHash('sha256').update(bullet + mode + type).digest('hex');
      const cached = await AICache.findOne({ hash });
      if (cached) {
        console.log('cache_hit');
        this.stats.cacheHitCount++;
        return cached.suggestion;
      }
      console.log('cache_miss');
      this.stats.cacheMissCount++;
    } catch (dbError) {
      console.error('AICache error:', dbError);
      console.log('cache_miss');
      this.stats.cacheMissCount++;
    }

    // Check and increment rate limit for the user
    if (userId) {
      const limitResult = await aiUsageService.checkAndIncrement(
        userId,
        'ai-rewrite',
        env.AI_REWRITE_DAILY_LIMIT
      );
      if (!limitResult.allowed) {
        const error = new Error('Daily AI quota temporarily exhausted. Please try again tomorrow or upgrade your API plan.');
        (error as any).statusCode = 429;
        (error as any).code = 'AI_APP_DAILY_LIMIT_EXCEEDED';
        (error as any).isApplicationLimit = true;
        throw error;
      }
    }

    // Select the appropriate prompt builder based on the mode
    let prompt: string;
    switch (mode) {
      case 'rewrite':
        prompt = rewritePrompt(bullet, type);
        break;
      case 'clarity':
        prompt = clarityPrompt(bullet, type);
        break;
      case 'quantify':
        prompt = quantifyPrompt(bullet, type);
        break;
      case 'technical':
        prompt = technicalPrompt(bullet, type);
        break;
      case 'leadership':
        prompt = leadershipPrompt(bullet, type);
        break;
      case 'shorten':
        prompt = shortenPrompt(bullet, type);
        break;
      default:
        throw new Error(`Invalid improvement mode: ${mode}`);
    }

    const limit = type === 'summary' ? 500 : 300;

    // Retry once if validation fails
    let attempts = 0;
    let suggestion = '';
    let lastError: any = null;

    while (attempts < 2) {
      attempts++;
      try {
        const startTime = Date.now();
        
        const { data: rawText } = await aiChainService.execute(
          (provider) => provider.generateText(prompt, { maxTokens: limit, temperature: 0.2 }),
          { context: 'ai.improve-bullet' }
        );

        const responseTime = Date.now() - startTime;
        this.stats.totalResponseTimeMs += responseTime;
        this.stats.aiCallCount++;

        const cleaned = this.cleanSuggestion(rawText, limit);

        // Validation Check
        if (this.validateSuggestion(cleaned)) {
          suggestion = cleaned;
          break; // Success
        } else {
          console.warn(`Validation failed for cleaned suggestion (attempt ${attempts}): "${cleaned}"`);
          if (attempts === 2) {
            throw new Error('AI suggestion failed validation (too short or incomplete sentence).');
          }
        }
      } catch (error: any) {
        lastError = error;
        // If it's a service unavailable or timeout, throw immediately
        if (error.statusCode === 503 || error.statusCode === 504) {
          throw error;
        }
        // For 429: if it's a per-minute limit with short retry, wait and retry once
        if (error.statusCode === 429) {
          const retrySeconds = error.retrySeconds || 0;
          if (!error.isDailyLimit && retrySeconds > 0 && retrySeconds <= 60 && attempts === 1) {
            console.log(`Rate limited. Waiting ${retrySeconds}s before retry...`);
            await new Promise(resolve => setTimeout(resolve, retrySeconds * 1000));
            continue; // Retry the while loop
          }
          throw error;
        }
        if (attempts === 2) {
          throw error;
        }
      }
    }

    if (!suggestion) {
      throw lastError || new Error('Failed to generate valid suggestions via AI service');
    }

    // Store in cache
    if (hash) {
      try {
        await AICache.create({ hash, suggestion });
      } catch (dbError) {
        console.error('AICache save error:', dbError);
      }
    }

    return suggestion;
  }

  /**
   * Helper to strip preambles, enclosing quotes, or list bullets,
   * returning exactly one single bullet/paragraph and enforcing a maximum length.
   */
  private cleanSuggestion(text: string, limit: number): string {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    let cleaned = lines[0] || '';

    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```[a-zA-Z]*\n/, '').replace(/\n```$/, '');
    }

    cleaned = cleaned.trim();

    if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
      cleaned = cleaned.slice(1, -1).trim();
    }
    if (cleaned.startsWith("'") && cleaned.endsWith("'")) {
      cleaned = cleaned.slice(1, -1).trim();
    }

    cleaned = cleaned.replace(/^[•\-\*\s]+/, '').trim();
    cleaned = cleaned.replace(/^\d+\.\s+/, '').trim();

    if (cleaned.length > limit) {
      // Find last punctuation before the limit
      const lastPunc = cleaned.slice(0, limit).search(/[\.\!\?]([^.\!?]*)$/);
      if (lastPunc > 150) {
        cleaned = cleaned.slice(0, lastPunc + 1).trim();
      } else {
        const lastSpace = cleaned.lastIndexOf(' ', limit);
        if (lastSpace > 150) {
          cleaned = cleaned.slice(0, lastSpace).trim();
        } else {
          cleaned = cleaned.slice(0, limit).trim();
        }
      }
    }

    return cleaned;
  }

  /**
   * Validates suggestion: length >= 20 characters, ends with punctuation, does not end mid-word
   */
  private validateSuggestion(text: string): boolean {
    const cleaned = text.trim();
    if (cleaned.length < 20) {
      return false;
    }
    // Must end with punctuation: ., !, ? (possibly followed by quotes)
    const endsWithPunctuation = /[\.\!\?]["']?$/.test(cleaned);
    if (!endsWithPunctuation) {
      return false;
    }
    // Must not end mid-word (should not end with an alphanumeric character without punctuation)
    if (/[a-zA-Z0-9]$/.test(cleaned)) {
      return false;
    }
    return true;
  }
}

export const aiService = new AIService();
