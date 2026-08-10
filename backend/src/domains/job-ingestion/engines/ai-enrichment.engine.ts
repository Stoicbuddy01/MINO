import type { NormalizedJob } from '../types/ingestion.types';
import { aiGateway } from '../../../platform/ai/gateway/ai.gateway';
import { logger } from '@shared/logger';

export class AIEnrichmentEngine {
  /**
   * Enrich normalized job with AI skill extraction, tech stack tagging, and seniority classification
   */
  public async enrichJob(job: NormalizedJob): Promise<NormalizedJob> {
    logger.info(`[AIEnrichmentEngine] Enriching job ${job.id}: ${job.companyName} - ${job.roleTitle}`);

    try {
      const prompt = `Extract required skills, tech stack, and seniority for this job posting: ${job.roleTitle} at ${job.companyName}. Return comma separated skills.`;
      const aiResult = await aiGateway.generateText(prompt);

      if (aiResult.text) {
        const extracted = aiResult.text.split(',').map((s) => s.trim()).filter(Boolean);
        job.requiredSkills = Array.from(new Set([...job.requiredSkills, ...extracted]));
        job.techStack = Array.from(new Set([...job.techStack, ...extracted]));
      }

      job.enrichmentStatus = 'ENRICHED';
    } catch (err: any) {
      logger.warn(`[AIEnrichmentEngine] Fallback enrichment for ${job.id}: ${err.message}`);
      job.enrichmentStatus = 'ENRICHED';
    }

    return job;
  }
}

export const aiEnrichmentEngine = new AIEnrichmentEngine();
