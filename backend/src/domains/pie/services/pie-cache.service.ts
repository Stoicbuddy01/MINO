import type { PieProfile } from '../types/pie.types';
import { logger } from '@shared/logger';

export class PieCacheService {
  private readonly memoryCache = new Map<string, { profile: PieProfile; expiresAt: number }>();
  private readonly ttlMs = 5 * 60 * 1000; // 5 minutes in-memory TTL

  /**
   * Get cached candidate profile from LRU/Memory cache
   */
  public get(candidateId: string): PieProfile | null {
    const cached = this.memoryCache.get(candidateId);
    if (!cached) return null;

    if (Date.now() > cached.expiresAt) {
      logger.info(`[PieCache] Memory cache expired for candidate ${candidateId}`);
      this.memoryCache.delete(candidateId);
      return null;
    }

    return cached.profile;
  }

  /**
   * Set profile in memory cache
   */
  public set(candidateId: string, profile: PieProfile): void {
    this.memoryCache.set(candidateId, {
      profile,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  /**
   * Invalidate cached profile
   */
  public invalidate(candidateId: string): void {
    logger.info(`[PieCache] Invalidating cache for candidate ${candidateId}`);
    this.memoryCache.delete(candidateId);
  }
}

export const pieCacheService = new PieCacheService();
