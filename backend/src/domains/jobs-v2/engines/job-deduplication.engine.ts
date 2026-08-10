import type { JobV2 } from '../types/jobs-v2.types';
import { logger } from '@shared/logger';

export class JobDeduplicationEngine {
  /**
   * Generates a fuzzy deduplication key based on normalized company name and role title
   */
  public generateFingerprint(job: JobV2): string {
    const cleanCompany = job.companyName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanRole = job.roleTitle
      .toLowerCase()
      .replace(/\(.*\)/g, '')
      .replace(/[^a-z0-9]/g, '');
    return `${cleanCompany}_${cleanRole}`;
  }

  /**
   * Scores source provider quality to select best listing when merging duplicates
   */
  private getSourceQualityScore(job: JobV2): number {
    let score = 0;
    if (job.sourceProvider?.includes('Greenhouse') || job.sourceProvider?.includes('Lever')) score += 50;
    else if (job.sourceProvider?.includes('Remotive')) score += 40;
    else if (job.sourceProvider?.includes('The Muse')) score += 30;
    else if (job.sourceProvider?.includes('Arbeitnow')) score += 20;

    if (job.companyLogo && !job.companyLogo.includes('placeholder')) score += 10;
    if (job.salaryRange && job.salaryRange !== 'Not Specified') score += 10;
    if (job.description && job.description.length > 200) score += 10;
    if (job.applyUrl) score += 10;

    return score;
  }

  /**
   * Deduplicates array of JobV2 listings and merges duplicate metadata
   */
  public deduplicate(jobs: JobV2[]): { uniqueJobs: JobV2[]; duplicateCount: number } {
    const map = new Map<string, JobV2>();
    let duplicateCount = 0;

    for (const job of jobs) {
      const fingerprint = this.generateFingerprint(job);
      const existing = map.get(fingerprint);

      if (!existing) {
        map.set(fingerprint, { ...job });
      } else {
        duplicateCount++;
        const currentQuality = this.getSourceQualityScore(existing);
        const incomingQuality = this.getSourceQualityScore(job);

        // If incoming job has higher quality, use it as primary but preserve extra skills
        if (incomingQuality > currentQuality) {
          const mergedSkills = Array.from(new Set([...job.requiredSkills, ...existing.requiredSkills]));
          map.set(fingerprint, {
            ...job,
            requiredSkills: mergedSkills,
          });
        } else {
          const mergedSkills = Array.from(new Set([...existing.requiredSkills, ...job.requiredSkills]));
          existing.requiredSkills = mergedSkills;
        }
      }
    }

    const uniqueJobs = Array.from(map.values());
    logger.info(`[JobDeduplicationEngine] Processed ${jobs.length} jobs -> ${uniqueJobs.length} unique (${duplicateCount} duplicates merged)`);

    return { uniqueJobs, duplicateCount };
  }
}

export const jobDeduplicationEngine = new JobDeduplicationEngine();
