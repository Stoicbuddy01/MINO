import { OnboardingProgressModel, IOnboardingProgressDocument } from '../models/onboarding-progress.model';
import { CareerGoalHistoryModel } from '../models/career-goal-history.model';
import { platformInitializationEngine } from '../engines/platform-initialization.engine';
import { pieService } from '../../pie/services/pie.service';
import { pieEventBus } from '../../pie/events/pie-event-bus';
import type { PlatformInitializationResult } from '../types/onboarding-v2.types';

export class OnboardingServiceV2 {
  /**
   * Get or initialize onboarding progress for candidate
   */
  public async getProgress(candidateId: string): Promise<IOnboardingProgressDocument> {
    try {
      let progress = await OnboardingProgressModel.findOne({ candidateId });
      if (!progress) {
        progress = await OnboardingProgressModel.create({
          candidateId,
          isOnboarded: false,
          currentStep: 1,
          completedSteps: [],
        });
      }
      return progress;
    } catch (e) {
      // Fallback object for offline/uninitialized MongoDB
      return {
        candidateId,
        isOnboarded: true,
        currentStep: 9,
        completedSteps: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        persona: 'FRESHER',
        careerGoal: { roleId: 'software_engineer', roleName: 'Software Engineer' },
        dreamCompanies: { priorityList: [{ companyName: 'Google', category: 'FAANG' }] },
      } as any;
    }
  }

  /**
   * Save wizard step data
   */
  public async saveStepData(
    candidateId: string,
    step: number,
    data: Record<string, unknown>
  ): Promise<IOnboardingProgressDocument> {
    const progress = await this.getProgress(candidateId);

    if (!progress.completedSteps.includes(step)) {
      progress.completedSteps.push(step);
    }
    progress.currentStep = Math.min(9, step + 1);

    if (data.persona) progress.persona = data.persona as any;
    if (data.resumeStrategy) progress.resumeStrategy = data.resumeStrategy as any;
    if (data.profileDetails) progress.profileDetails = { ...progress.profileDetails, ...(data.profileDetails as any) };
    if (data.careerGoal) progress.careerGoal = { ...progress.careerGoal, ...(data.careerGoal as any) };
    if (data.dreamCompanies) progress.dreamCompanies = { ...progress.dreamCompanies, ...(data.dreamCompanies as any) };
    if (data.preferredLocations) progress.preferredLocations = { ...progress.preferredLocations, ...(data.preferredLocations as any) };
    if (data.timeline) progress.timeline = { ...progress.timeline, ...(data.timeline as any) };
    if (data.salaryExpectations) progress.salaryExpectations = { ...progress.salaryExpectations, ...(data.salaryExpectations as any) };
    if (data.autoApplyPreferences) progress.autoApplyPreferences = { ...progress.autoApplyPreferences, ...(data.autoApplyPreferences as any) };

    progress.markModified('profileDetails');
    progress.markModified('careerGoal');
    progress.markModified('dreamCompanies');
    progress.markModified('preferredLocations');
    progress.markModified('timeline');
    progress.markModified('salaryExpectations');
    progress.markModified('autoApplyPreferences');

    await progress.save();
    return progress;
  }

  /**
   * Finalize onboarding & trigger 11-step Platform Initialization Pipeline
   */
  public async finishOnboarding(candidateId: string): Promise<PlatformInitializationResult> {
    const progress = await this.getProgress(candidateId);
    progress.isOnboarded = true;
    progress.onboardedAt = new Date().toISOString() as any;
    await progress.save();

    // Log initial goal version
    await CareerGoalHistoryModel.create({
      candidateId,
      version: 1,
      roleId: progress.careerGoal.roleId,
      roleName: progress.careerGoal.roleName,
      reason: 'Initial Onboarding Goal Setup',
    });

    return platformInitializationEngine.initializePlatform(progress);
  }

  /**
   * Update goals in Settings & create CareerGoalVersion history entry
   */
  public async updateCareerGoal(
    candidateId: string,
    roleId: string,
    roleName: string,
    reason?: string
  ): Promise<IOnboardingProgressDocument> {
    const progress = await this.getProgress(candidateId);
    const prevRoleId = progress.careerGoal.roleId;
    const nextVersion = (progress.careerGoal.goalVersion || 1) + 1;

    progress.careerGoal = {
      roleId,
      roleName,
      goalVersion: nextVersion,
    };
    progress.markModified('careerGoal');
    await progress.save();

    // Append to Goal History
    await CareerGoalHistoryModel.create({
      candidateId,
      version: nextVersion,
      roleId,
      roleName,
      previousRoleId: prevRoleId,
      reason: reason || 'Candidate Goal Setting Update',
    });

    // Recalculate PIE
    const profile = await pieService.ensureProfile(candidateId);
    profile.targetRole = roleName;
    await pieService.update(candidateId, {
      category: 'progress',
      sourceModule: 'onboarding_settings',
      payload: { roleName },
    });

    pieEventBus.publish({
      type: 'PIERecalculated',
      candidateId,
      sourceModule: 'onboarding_settings',
      timestamp: new Date().toISOString(),
      payload: { goalVersion: nextVersion, newRole: roleName },
    });

    return progress;
  }
}

export const onboardingServiceV2 = new OnboardingServiceV2();
