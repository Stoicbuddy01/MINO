import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { learningPlatformService } from '../services/learning-platform.service';
import { learningProgressService } from '../services/learning-progress.service';
import { marketDemandEngine } from '../engines/market-demand.engine';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const learningController = {
  /**
   * GET /api/learning/dashboard
   */
  async getDashboard(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const dashboard = await learningPlatformService.getLearningDashboard(userId);
      return sendSuccess(res, dashboard, 200, 'Learning Platform Dashboard retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/learning/roadmap
   */
  async getRoadmap(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const roadmap = await learningPlatformService.getRoadmap(userId);
      return sendSuccess(res, roadmap, 200, 'Adaptive Learning Roadmap retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/learning/skill-gap
   */
  async getSkillGap(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const dashboard = await learningPlatformService.getLearningDashboard(userId);
      return sendSuccess(res, dashboard.skillGapProfile, 200, 'Unified Skill Gap Profile retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/learning/market-demand
   */
  async getMarketDemand(req: AuthRequest, res: Response): Promise<any> {
    try {
      const skillName = req.query.skill as string;
      if (skillName) {
        const demand = marketDemandEngine.calculateSkillMarketDemand(skillName);
        return sendSuccess(res, demand, 200, `Market demand retrieved for ${skillName}`);
      }
      const trending = marketDemandEngine.getTrendingSkillsDemand();
      return sendSuccess(res, trending, 200, 'Trending skills market demand retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/learning/progress
   */
  async updateProgress(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const { skillName, action, hoursSpent } = req.body;

      if (!skillName) {
        return sendError(res, 'BAD_REQUEST', 'Missing skillName parameter', 400);
      }

      let updatedProgress;
      if (action === 'COMPLETE') {
        updatedProgress = learningProgressService.completeSkill(userId, skillName, hoursSpent || 4);
      } else {
        updatedProgress = learningProgressService.startSkill(userId, skillName);
      }

      return sendSuccess(res, updatedProgress, 200, `Progress updated for ${skillName}`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
