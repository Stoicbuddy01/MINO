import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

interface CacheEntry {
  data: { jobs: JobV2[]; total: number };
  timestamp: number;
  ttlMs: number;
}

export class JobCacheService {
  private cache = new Map<string, CacheEntry>();
  private hits = 0;
  private misses = 0;

  public generateKey(params: Record<string, any>): string {
    const keys = Object.keys(params).sort();
    const str = keys.map((k) => `${k}=${params[k]}`).join('&');
    return `job_search_${str}`;
  }

  public get(key: string): { jobs: JobV2[]; total: number } | null {
    const entry = this.cache.get(key);
    if (!entry) {
      this.misses++;
      return null;
    }

    if (Date.now() - entry.timestamp > entry.ttlMs) {
      this.cache.delete(key);
      this.misses++;
      return null;
    }

    this.hits++;
    logger.info(`[JobCacheService] Cache HIT for key: ${key}`);
    return entry.data;
  }

  public set(key: string, data: { jobs: JobV2[]; total: number }, ttlMs = 300000) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttlMs,
    });
  }

  public clear() {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }

  public getStats() {
    const totalRequests = this.hits + this.misses;
    const hitRate = totalRequests > 0 ? Math.round((this.hits / totalRequests) * 100) : 0;
    return {
      hits: this.hits,
      misses: this.misses,
      hitRatePercentage: hitRate,
      cacheSize: this.cache.size,
    };
  }
}

export const jobCacheService = new JobCacheService();
