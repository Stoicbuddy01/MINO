import { contextBuilderAggregator } from '../builders/context-builder.aggregator';
import { personalizationCacheService } from '../cache/personalization-cache.service';
import type { CandidateContext, DynamicDashboardWidgetPayload } from '../types/personalization.types';
import { pieEventBus } from '../../pie/events/pie-event-bus';
import { logger } from '@shared/logger';

export class PersonalizationService {
  /**
   * Get cached or freshly computed CandidateContext
   */
  public async getCandidateContext(candidateId: string, forceRefresh = false): Promise<CandidateContext> {
    if (!forceRefresh) {
      const cached = personalizationCacheService.get(candidateId);
      if (cached) return cached;
    }

    const freshContext = await contextBuilderAggregator.buildContext(candidateId);
    personalizationCacheService.set(candidateId, freshContext);

    // Emit event asynchronously
    pieEventBus.publish({
      type: 'PIERecalculated',
      candidateId,
      sourceModule: 'platform_personalization',
      timestamp: new Date().toISOString(),
      payload: { version: freshContext.version, role: freshContext.targetRole.roleName },
    });

    return freshContext;
  }

  /**
   * Get dynamic dashboard payload for candidate
   */
  public async getDashboardPayload(candidateId: string): Promise<DynamicDashboardWidgetPayload> {
    const context = await this.getCandidateContext(candidateId);
    return contextBuilderAggregator.buildDashboardPayload(context);
  }

  /**
   * Recalculate context & clear cache
   */
  public async recalculateContext(candidateId: string): Promise<CandidateContext> {
    logger.info(`[PersonalizationService] Recalculating personalization context for: ${candidateId}`);
    personalizationCacheService.invalidate(candidateId);
    return this.getCandidateContext(candidateId, true);
  }
}

export const personalizationService = new PersonalizationService();
