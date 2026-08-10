import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { autoApplyService } from '../services/auto-apply.service';
import { retryEngine } from '../engines/retry.engine';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const autoApplyController = {
  /**
   * POST /api/auto-apply/run
   */
  async runPipeline(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const result = await autoApplyService.runPipeline(req.user.userId);
      return sendSuccess(res, result, 200, 'Auto-Apply pipeline evaluation executed successfully');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/auto-apply/approval-queue
   */
  async getApprovalQueue(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const queue = await autoApplyService.getApprovalQueue(req.user.userId);
      return sendSuccess(res, queue, 200, 'Approval queue items retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/auto-apply/approve/:id
   */
  async approve(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const queueItemId = req.params.id as string;
      const result = await autoApplyService.approveItem(queueItemId, req.user.userId);
      return sendSuccess(res, result, 200, 'Queued job approved and submitted to ALE');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/auto-apply/reject/:id
   */
  async reject(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const queueItemId = req.params.id as string;
      const result = await autoApplyService.rejectItem(queueItemId, req.user.userId);
      return sendSuccess(res, result, 200, 'Queue item rejected');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/auto-apply/stats
   */
  async getStats(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const stats = await autoApplyService.getStats(req.user.userId);
      return sendSuccess(res, stats, 200, 'Auto-Apply statistics retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/auto-apply/submission-events
   */
  async getSubmissionEvents(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const events = autoApplyService.getSubmissionEvents(req.user.userId);
      return sendSuccess(res, events, 200, 'Submission events retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/auto-apply/retry-queue
   */
  async getRetryQueue(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const retries = retryEngine.getRetryQueue();
      const dlq = retryEngine.getDeadLetterQueue();
      return sendSuccess(res, { retries, deadLetterQueue: dlq }, 200, 'Retry queue retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
