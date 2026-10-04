import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { personalizationService } from '../services/personalization.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const personalizationController = {
  /**
   * GET /api/personalization/context
   */
  async getContext(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const forceRefresh = req.query.refresh === 'true';
      const context = await personalizationService.getCandidateContext(req.user.userId, forceRefresh);
      return sendSuccess(res, context, 200, 'Candidate personalization context retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/personalization/dashboard
   */
  async getDashboard(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const dashboardPayload = await personalizationService.getDashboardPayload(req.user.userId);
      return sendSuccess(res, dashboardPayload, 200, 'Dynamic dashboard context payload retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/personalization/recalculate
   */
  async recalculate(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const refreshed = await personalizationService.recalculateContext(req.user.userId);
      return sendSuccess(res, refreshed, 200, 'Personalization context recalculated');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * PUT /api/personalization/context
   */
  async updateContext(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const updated = await personalizationService.updateCandidateContext(req.user.userId, req.body);
      return sendSuccess(res, updated, 200, 'Candidate personalization context updated');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
