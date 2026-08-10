import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { aiCoachService } from '../services/ai-coach.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const aiCoachController = {
  /**
   * GET /api/ai-coach/briefing
   */
  async getBriefing(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const briefing = await aiCoachService.getDailyBriefing(req.user.userId);
      return sendSuccess(res, briefing, 200, 'Daily morning briefing retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/ai-coach/chat
   */
  async chat(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const { message } = req.body;
      if (!message) return sendError(res, 'VALIDATION_ERROR', 'Message text is required', 400);

      const reply = await aiCoachService.chatWithCoach(req.user.userId, message);
      return sendSuccess(res, reply, 200, 'AI Coach response generated');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/ai-coach/insights
   */
  async getInsights(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const insights = await aiCoachService.getInsights(req.user.userId);
      return sendSuccess(res, insights, 200, 'Career insights retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
