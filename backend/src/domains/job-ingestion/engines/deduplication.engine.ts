import type { NormalizedJob } from '../types/ingestion.types';
import { logger } from '@shared/logger';

const seenHashes = new Set<string>();

export class DeduplicationEngine {
  /**
   * Filter out duplicate jobs based on fingerprint hashing
   */
  public deduplicate(jobs: NormalizedJob[]): { uniqueJobs: NormalizedJob[]; duplicateCount: number } {
    const uniqueJobs: NormalizedJob[] = [];
    let duplicateCount = 0;

    for (const j of jobs) {
      if (seenHashes.has(j.deduplicationHash)) {
        duplicateCount++;
        logger.info(`[DeduplicationEngine] Duplicate job purged: ${j.companyName} - ${j.roleTitle}`);
      } else {
        seenHashes.add(j.deduplicationHash);
        uniqueJobs.push(j);
      }
    }

    return { uniqueJobs, duplicateCount };
  }
}

export const deduplicationEngine = new DeduplicationEngine();
