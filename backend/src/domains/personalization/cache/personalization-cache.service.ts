import type { CandidateContext } from '../types/personalization.types';

export class PersonalizationCacheService {
  private cache = new Map<string, { context: CandidateContext; expiresAt: number }>();
  private readonly defaultTtlMs = 15 * 60 * 1000; // 15 minutes TTL

  public get(candidateId: string): CandidateContext | null {
    const entry = this.cache.get(candidateId);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(candidateId);
      return null;
    }
    return entry.context;
  }

  public set(candidateId: string, context: CandidateContext, ttlMs = this.defaultTtlMs): void {
    this.cache.set(candidateId, {
      context,
      expiresAt: Date.now() + ttlMs,
    });
  }

  public invalidate(candidateId: string): void {
    this.cache.delete(candidateId);
  }

  public clear(): void {
    this.cache.clear();
  }
}

export const personalizationCacheService = new PersonalizationCacheService();
