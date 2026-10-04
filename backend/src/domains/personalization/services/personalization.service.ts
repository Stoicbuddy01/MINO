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

  /**
   * Update candidate context preferences (target role, companies, locations, salary, skills)
   */
  public async updateCandidateContext(candidateId: string, data: any): Promise<CandidateContext> {
    logger.info(`[PersonalizationService] Updating candidate context for: ${candidateId}`);
    const { onboardingServiceV2 } = await import('../../onboarding/services/onboarding-v2.service');
    const { pieService } = await import('../../pie/services/pie.service');

    const progress = await onboardingServiceV2.getProgress(candidateId);
    if (data.targetRole?.roleName) {
      const roleName = data.targetRole.roleName;
      const roleId = roleName.toLowerCase().replace(/[^a-z0-9]/g, '_');
      progress.careerGoal = { ...(progress.careerGoal || {}), roleId, roleName };
      progress.markModified('careerGoal');
    }

    if (Array.isArray(data.targetCompanies)) {
      const priorityList = data.targetCompanies.map((c: string) => ({
        companyName: c,
        category: 'Top Target',
      }));
      progress.dreamCompanies = { ...(progress.dreamCompanies || {}), priorityList };
      progress.markModified('dreamCompanies');
    }

    if (Array.isArray(data.preferredLocations) || data.prefersRemote !== undefined) {
      const cities = Array.isArray(data.preferredLocations) ? data.preferredLocations : [];
      const workMode: ('REMOTE' | 'HYBRID' | 'ONSITE')[] = data.prefersRemote ? ['REMOTE'] : ['HYBRID', 'ONSITE'];
      progress.preferredLocations = { ...(progress.preferredLocations || {}), cities, workMode };
      progress.markModified('preferredLocations');
    }

    if (data.salaryExpectations) {
      const min = typeof data.salaryExpectations.min === 'number' ? data.salaryExpectations.min : 80000;
      progress.salaryExpectations = {
        currency: data.salaryExpectations.currency || 'USD',
        minimumSalary: min,
        preferredSalary: Math.round(min * 1.25),
        dreamSalary: Math.round(min * 1.5),
      };
      progress.markModified('salaryExpectations');
    }

    if (Array.isArray(data.skills)) {
      progress.profileDetails = {
        ...(progress.profileDetails || {}),
        skills: data.skills,
      };
      progress.markModified('profileDetails');
    }

    await progress.save();

    try {
      const { PieProfile: PieProfileModel } = await import('../../pie/models/pie-profile.model');
      const pieUpdate: Record<string, any> = {};
      if (data.targetRole?.roleName) {
        pieUpdate.targetRole = data.targetRole.roleName;
      }
      if (Array.isArray(data.targetCompanies) && data.targetCompanies.length > 0) {
        pieUpdate.targetCompany = data.targetCompanies[0];
      }
      if (Object.keys(pieUpdate).length > 0) {
        await PieProfileModel.updateOne({ candidateId }, { $set: pieUpdate });
      }
    } catch (e) {
      // Ignored if DB buffering
    }

    return this.recalculateContext(candidateId);
  }
}

export const personalizationService = new PersonalizationService();
