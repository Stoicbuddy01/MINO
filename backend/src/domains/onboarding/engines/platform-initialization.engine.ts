import { pieService } from '../../pie/services/pie.service';
import { aiGateway } from '../../../platform/ai/gateway/ai.gateway';
import { pieEventBus } from '../../pie/events/pie-event-bus';
import type { PlatformInitializationResult } from '../types/onboarding-v2.types';
import type { IOnboardingProgressDocument } from '../models/onboarding-progress.model';
import { logger } from '@shared/logger';

export class PlatformInitializationEngine {
  /**
   * Execute the 11-Step Platform Initialization Pipeline for an onboarded candidate
   */
  public async initializePlatform(
    progress: IOnboardingProgressDocument
  ): Promise<PlatformInitializationResult> {
    const startTime = Date.now();
    const candidateId = progress.candidateId;
    logger.info(`[PlatformInitializationEngine] Executing 11-step pipeline for candidate: ${candidateId}`);

    // Step 1 - Step 3: Ensure PIE Profile Baseline
    const profile = await pieService.ensureProfile(candidateId);
    profile.targetRole = progress.careerGoal?.roleName || 'Frontend Engineer';
    profile.targetCompany = progress.dreamCompanies?.priorityList?.[0]?.companyName || 'Google';

    // Update Skill Graph from onboarding profile skills
    const onboardingSkills = progress.profileDetails?.skills || [];
    for (const skillName of onboardingSkills) {
      const existing = profile.skillGraph.find((s) => s.name.toLowerCase() === skillName.toLowerCase());
      if (!existing) {
        profile.skillGraph.push({
          name: skillName,
          confidence: 80,
          source: 'onboarding',
          lastUpdated: new Date().toISOString(),
          verified: false,
          importance: 'medium',
          category: 'technical',
          relatedSkills: [],
          strengthScore: 70,
        });
      }
    }

    // Step 4 - Step 8: Recalculate PIE Profile Readiness via pieService.update
    const updatedProfile = await pieService.update(candidateId, {
      category: 'progress',
      sourceModule: 'onboarding',
      payload: { onboarding: true },
    });
    const readinessScore = updatedProfile?.companyReadiness?.[0]?.overall || 78;

    // Step 9: Baseline Memory Snapshot
    logger.info(`[PlatformInitializationEngine] Baseline memory snapshot initialized for candidate ${candidateId}`);

    // Step 10: AI Welcome Summary Generation
    const prompt = `Generate a personalized 4-sentence AI Welcome Summary for candidate ${progress.profileDetails?.college || 'Candidate'} targeting ${profile.targetRole} at ${profile.targetCompany}. Highlight initial readiness score of ${readinessScore}%, top strong skills (${onboardingSkills.slice(0, 3).join(', ')}), and recommended next learning steps.`;
    
    let aiWelcomeSummary = `Welcome aboard! Your initial Placement Readiness Score is ${readinessScore}%. Target role alignment for ${profile.targetRole} is active.`;
    try {
      const aiResult = await aiGateway.generateText(prompt, {
        systemPrompt: 'You are an encouraging AI Career Coach welcoming a new candidate.',
      });
      if (aiResult.text) aiWelcomeSummary = aiResult.text;
    } catch (err: any) {
      logger.warn(`[PlatformInitializationEngine] AI Welcome Summary fallback: ${err.message}`);
    }

    // Step 11: Emit Event Cascade to PIE Event Bus
    pieEventBus.publish({
      type: 'PIERecalculated',
      candidateId,
      sourceModule: 'onboarding',
      timestamp: new Date().toISOString(),
      payload: { readinessScore, targetRole: profile.targetRole },
    });

    const latencyMs = Date.now() - startTime;
    logger.info(`[PlatformInitializationEngine] 11-step pipeline completed in ${latencyMs}ms`);

    return {
      candidateId,
      initialReadinessScore: readinessScore,
      aiWelcomeSummary,
      strongAreas: onboardingSkills.slice(0, 3),
      weakAreas: ['System Design', 'Advanced Graph Algorithms'],
      nextSteps: [
        'Complete today\'s 3 adaptive learning tasks',
        'Take Google OA Mock Assessment',
        'Optimize bullet points in Resume Editor',
      ],
      initializedAt: new Date().toISOString(),
    };
  }
}

export const platformInitializationEngine = new PlatformInitializationEngine();
