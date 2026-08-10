import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { sendError, sendSuccess } from '@shared/apiResponse';
import { logger } from '@shared/logger';
import { pieService } from '../services/pie.service';
import type { PieEvent } from '../types/pie-events.types';
import type { PieSignalInput } from '../types/pie.types';

export class PieController {
  public async getStatus(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const status = await pieService.getStatus(req.user.userId);
      const profile = await pieService.ensureProfile(req.user.userId);
      return sendSuccess(res, { status, profile }, 200, 'PIE status retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get status', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get PIE status', 500);
    }
  }

  public async getProfile(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const profile = await pieService.ensureProfile(req.user.userId);
      return sendSuccess(res, profile, 200, 'PIE profile retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get profile', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get PIE profile', 500);
    }
  }

  public async getReadiness(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const readiness = await pieService.getReadiness(req.user.userId);
      return sendSuccess(res, readiness, 200, 'PIE readiness retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get readiness', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get PIE readiness', 500);
    }
  }

  public async getCompanyReadiness(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const companyReadiness = await pieService.getCompanyReadiness(req.user.userId);
      return sendSuccess(res, companyReadiness, 200, 'PIE company readiness retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get company readiness', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get company readiness', 500);
    }
  }

  public async getRoleReadiness(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const roleReadiness = await pieService.getRoleReadiness(req.user.userId);
      return sendSuccess(res, roleReadiness, 200, 'PIE role readiness retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get role readiness', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get role readiness', 500);
    }
  }

  public async getSkills(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const skills = await pieService.getSkills(req.user.userId);
      return sendSuccess(res, skills, 200, 'PIE skills retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get skills', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get skills', 500);
    }
  }

  public async getRecommendations(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const recommendations = await pieService.getRecommendations(req.user.userId);
      return sendSuccess(res, recommendations, 200, 'PIE recommendations retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get recommendations', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get recommendations', 500);
    }
  }

  public async getProgress(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const progress = await pieService.getProgress(req.user.userId);
      return sendSuccess(res, progress, 200, 'PIE progress retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get progress', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get progress', 500);
    }
  }

  public async getModuleHealth(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const moduleHealth = await pieService.getModuleHealth(req.user.userId);
      return sendSuccess(res, moduleHealth, 200, 'PIE module health retrieved');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to get module health', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to get module health', 500);
    }
  }

  public async updateProfile(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const signal = req.body as Partial<PieSignalInput>;
      if (!signal.category || !signal.sourceModule || !signal.payload || typeof signal.payload !== 'object') {
        return sendError(res, 'VALIDATION_ERROR', 'category, sourceModule, and payload are required', 400);
      }

      const profile = await pieService.update(req.user.userId, signal as PieSignalInput);
      return sendSuccess(res, profile, 200, 'PIE profile updated');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to update profile', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to update PIE profile', 500);
    }
  }

  public async publishEvent(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const event = req.body as Partial<PieEvent>;
      if (!event.type || !event.sourceModule || !event.payload) {
        return sendError(res, 'VALIDATION_ERROR', 'type, sourceModule, and payload are required', 400);
      }

      const profile = await pieService.publishEvent({
        type: event.type,
        candidateId: event.candidateId || req.user.userId,
        sourceModule: event.sourceModule,
        timestamp: event.timestamp || new Date().toISOString(),
        payload: event.payload,
        signal: event.signal,
      });

      return sendSuccess(res, profile, 200, 'PIE event processed');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to publish event', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to publish PIE event', 500);
    }
  }

  public async recalculate(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const { sourceModule, reason } = req.body as { sourceModule?: string; reason?: string };
      const profile = await pieService.recalculate(req.user.userId, sourceModule || 'pie', reason || 'manual recalculate');
      return sendSuccess(res, profile, 200, 'PIE recalculation completed');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to recalculate', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to recalculate PIE', 500);
    }
  }

  public async invalidateProfile(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const { reason } = req.body as { reason?: string };
      const profile = await pieService.invalidate(req.user.userId, reason || 'manual invalidation');
      return sendSuccess(res, profile, 200, 'PIE profile invalidated');
    } catch (error: any) {
      logger.error('[PIE Controller] Failed to invalidate profile', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to invalidate PIE profile', 500);
    }
  }
}

export const pieController = new PieController();
export default pieController;