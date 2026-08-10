import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

export interface JobValidationResult {
  validJobs: JobV2[];
  expiredJobsRemoved: number;
}

export class JobValidationEngine {
  private maxAgeDays = 60;

  /**
   * Validates live job listings, filters expired or incomplete records, and stamps lastVerifiedAt
   */
  public validateJobs(jobs: JobV2[]): JobValidationResult {
    const validJobs: JobV2[] = [];
    let expiredJobsRemoved = 0;
    const now = Date.now();
    const maxAgeMs = this.maxAgeDays * 24 * 60 * 60 * 1000;

    for (const job of jobs) {
      if (!job.companyName || !job.roleTitle || job.roleTitle.trim().length === 0) {
        expiredJobsRemoved++;
        continue;
      }

      // Check date age
      const postedTime = new Date(job.postedAt || job.postedDate || Date.now()).getTime();
      if (now - postedTime > maxAgeMs) {
        expiredJobsRemoved++;
        logger.info(`[JobValidationEngine] Filtered out stale job (${job.roleTitle} at ${job.companyName}, posted ${Math.round((now - postedTime) / (24 * 60 * 60 * 1000))}d ago)`);
        continue;
      }

      validJobs.push({
        ...job,
        lastVerifiedAt: new Date().toISOString(),
      });
    }

    logger.info(`[JobValidationEngine] Validated ${jobs.length} jobs -> ${validJobs.length} active (${expiredJobsRemoved} expired/invalid removed)`);

    return {
      validJobs,
      expiredJobsRemoved,
    };
  }
}

export const jobValidationEngine = new JobValidationEngine();
