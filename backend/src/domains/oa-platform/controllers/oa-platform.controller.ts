import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { oaPlatformService } from '../services/oa-platform.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const oaPlatformController = {
  /**
   * GET /api/oa-platform/catalog
   */
  async getCatalog(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const catalog = await oaPlatformService.getCatalog();
      return sendSuccess(res, catalog, 200, 'Assessment catalog retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/oa-platform/session/start
   */
  async startSession(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const { blueprintId } = req.body;
      const session = await oaPlatformService.startSession(blueprintId, req.user.userId);
      return sendSuccess(res, session, 200, 'Assessment session initialized');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/oa-platform/session/:id/submit
   */
  async submitAssessment(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const sessionId = req.params.id as string;
      const { answers } = req.body;
      const result = await oaPlatformService.submitAssessment(sessionId, answers || {});
      return sendSuccess(res, result, 200, 'Assessment submitted and evaluated');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/oa-platform/results/:id
   */
  async getResult(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const sessionId = req.params.id as string;
      const result = await oaPlatformService.getResult(sessionId);
      if (!result) return sendError(res, 'NOT_FOUND', 'Result not found', 404);
      return sendSuccess(res, result, 200, 'Assessment result retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
