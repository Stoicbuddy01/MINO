import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { jobIngestionService } from '../services/job-ingestion.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const jobIngestionController = {
  /**
   * GET /api/job-ingestion/providers
   */
  async getProviders(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const providers = await jobIngestionService.getProviders();
      return sendSuccess(res, providers, 200, 'Ingestion providers retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/job-ingestion/providers/:id/sync
   */
  async syncProvider(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const providerId = req.params.id as string;
      const log = await jobIngestionService.syncProvider(providerId);
      return sendSuccess(res, log, 200, `Sync execution triggered for provider ${providerId}`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/job-ingestion/stats
   */
  async getStats(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const stats = await jobIngestionService.getStats();
      return sendSuccess(res, stats, 200, 'Ingestion statistics retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/job-ingestion/logs
   */
  async getLogs(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const logs = await jobIngestionService.getLogs();
      return sendSuccess(res, logs, 200, 'Ingestion execution logs retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
