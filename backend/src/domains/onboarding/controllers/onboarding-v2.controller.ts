import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { onboardingServiceV2 } from '../services/onboarding-v2.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const onboardingControllerV2 = {
  /**
   * GET /api/onboarding/status
   */
  async getStatus(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const progress = await onboardingServiceV2.getProgress(req.user.userId);
      return sendSuccess(
        res,
        {
          isOnboarded: progress.isOnboarded,
          currentStep: progress.currentStep,
          completedSteps: progress.completedSteps,
          persona: progress.persona,
          resumeStrategy: progress.resumeStrategy,
          careerGoal: progress.careerGoal,
          dreamCompanies: progress.dreamCompanies,
        },
        200,
        'Onboarding status retrieved'
      );
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/onboarding/step
   */
  async saveStep(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const { step, data } = req.body;
      if (typeof step !== 'number') {
        return sendError(res, 'VALIDATION_ERROR', 'Step number is required', 400);
      }
      const updated = await onboardingServiceV2.saveStepData(req.user.userId, step, data || {});
      return sendSuccess(res, updated, 200, `Step ${step} data saved successfully`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/onboarding/finish
   */
  async finish(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const initResult = await onboardingServiceV2.finishOnboarding(req.user.userId);
      return sendSuccess(res, initResult, 200, 'Platform initialization pipeline completed');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * PUT /api/onboarding/settings/goals
   */
  async updateGoal(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const { roleId, roleName, reason } = req.body;
      if (!roleId || !roleName) {
        return sendError(res, 'VALIDATION_ERROR', 'roleId and roleName are required', 400);
      }
      const updated = await onboardingServiceV2.updateCareerGoal(
        req.user.userId,
        roleId,
        roleName,
        reason
      );
      return sendSuccess(res, updated, 200, 'Career goal version updated');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
