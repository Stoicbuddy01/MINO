import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { adminService } from '../services/admin.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const adminController = {
  /**
   * GET /api/admin/metrics
   */
  async getMetrics(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const metrics = await adminService.getSystemMetrics();
      return sendSuccess(res, metrics, 200, 'System metrics retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/admin/feature-flags
   */
  async getFeatureFlags(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const flags = await adminService.listFeatureFlags();
      return sendSuccess(res, flags, 200, 'Feature flags retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/admin/feature-flags/:key/toggle
   */
  async toggleFeatureFlag(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const key = req.params.key as string;
      const updated = await adminService.toggleFeatureFlag(key);
      return sendSuccess(res, updated, 200, `Feature flag ${key} toggled`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/admin/ai-ops
   */
  async getAIOperations(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const aiOps = await adminService.getAIOperations();
      return sendSuccess(res, aiOps, 200, 'AI operations telemetry retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/admin/audit-logs
   */
  async getAuditLogs(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const logs = await adminService.getAuditLogs();
      return sendSuccess(res, logs, 200, 'Audit logs retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
