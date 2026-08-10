import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { copilotService } from '../services/copilot.service';
import { proactiveCopilotService } from '../services/proactive-copilot.service';
import { copilotContextBuilder } from '../engines/copilot-context-builder';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const copilotController = {
  /**
   * GET /api/copilot/dashboard
   */
  async getDashboard(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const dashboard = await copilotService.getDashboardPayload(userId);
      return sendSuccess(res, dashboard, 200, 'AI Career Copilot Dashboard retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/copilot/daily-briefing
   */
  async getDailyBriefing(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const briefing = await copilotService.getDailyBriefing(userId);
      return sendSuccess(res, briefing, 200, 'Daily Briefing retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/copilot/chat
   */
  async chat(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const { message } = req.body;

      if (!message || message.trim().length === 0) {
        return sendError(res, 'BAD_REQUEST', 'Message parameter cannot be empty', 400);
      }

      const reasoning = await copilotService.chat(userId, message);
      return sendSuccess(res, reasoning, 200, 'Copilot reasoning response generated');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/copilot/career-health
   */
  async getCareerHealth(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const health = await copilotService.getCareerHealth(userId);
      return sendSuccess(res, health, 200, 'Career Health Score retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/copilot/goals
   */
  async getGoals(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const goals = await copilotService.getCareerGoals(userId);
      return sendSuccess(res, goals, 200, 'Active career goals retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/copilot/recommendations
   */
  async getRecommendations(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const deepCtx = await copilotContextBuilder.buildDeepContext(userId);
      const recs = proactiveCopilotService.generateProactiveRecommendations(deepCtx);
      return sendSuccess(res, recs, 200, 'Proactive recommendations retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
