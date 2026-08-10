import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { Resume } from '../../resume/models/Resume';
import { CareerGapReport } from '../models/career-gap-report.model';
import { careerGapService } from '../services/career-gap.service';
import { sendSuccess, sendError } from '@shared/apiResponse';
import { getAIProvider } from '@domains/ai/providers/ai-provider.factory';
import { logger } from '@shared/logger';
import { pieService } from '@domains/pie/services/pie.service';

export class CareerGapController {
  /**
   * Generates a career gap analysis report against a career goal.
   * Checks caching and applies daily limits.
   */
  public async generate(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { resumeId, careerGoal } = req.body;
      if (!resumeId || !careerGoal || typeof careerGoal !== 'object' || !careerGoal.targetRole) {
        return sendError(res, 'VALIDATION_ERROR', 'resumeId and careerGoal (with targetRole) are required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const resume = await Resume.findOne({ _id: resumeId, userId: req.user.userId });
      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      const resumeHash = careerGapService.generateResumeHash(resume as any);
      const goalHash = careerGapService.generateCareerGoalHash(careerGoal);

      // Cache check
      const cached = await careerGapService.getCachedReport(resumeId, goalHash, resumeHash);
      if (cached) {
        logger.info('[Career Gap Controller] Report loaded from cache', { resumeId, goalHash });
        return sendSuccess(res, cached, 200, 'Career gap report loaded from cache');
      }

      // Generate analysis report
      const result = await careerGapService.generateReport(resume as any, careerGoal, req.user.userId);
      const provider = getAIProvider();

      // Persist Report
      const report = await CareerGapReport.create({
        resumeId,
        userId: req.user.userId,
        resumeHash,
        careerGoalHash: goalHash,
        currentLevel: result.currentLevel,
        careerGoal: result.careerGoal,
        missingSkills: result.missingSkills,
        missingTechnologies: result.missingTechnologies,
        missingKnowledge: result.missingKnowledge,
        missingProjects: result.missingProjects,
        recommendedProjects: result.recommendedProjects,
        learningRoadmap: result.learningRoadmap,
        analysisMetadata: {
          promptVersion: '1.0.0',
          provider: provider.name,
          model: provider.model,
        },
      });

      await pieService.publishEvent({
        type: 'CareerGapUpdated',
        candidateId: req.user.userId,
        sourceModule: 'career-gap',
        timestamp: new Date().toISOString(),
        payload: {
          reportId: report._id.toString(),
          resumeId,
          missingSkills: result.missingSkills,
          currentLevel: result.currentLevel,
        },
        signal: {
          category: 'career-gap',
          sourceModule: 'career-gap',
          payload: {
            area: result.missingSkills[0] || 'Career Gap',
            priority: 'high',
            impact: 20,
            reason: 'Derived from career gap analysis',
          }
        }
      });

      logger.info('[Career Gap Controller] Report generated successfully', {
        reportId: report._id,
        targetRole: careerGoal.targetRole,
      });

      return sendSuccess(res, report, 200, 'Career gap report generated successfully');
    } catch (error: any) {
      logger.error('[Career Gap Controller] Failed to generate career gap report', error);
      if (error.statusCode === 429 || error.status === 429 || error.code === 'AI_RATE_LIMIT_EXCEEDED' || (error.message && error.message.includes('429'))) {
        return sendError(res, 'AI_RATE_LIMIT_EXCEEDED', 'Daily AI quota exhausted. Please try again later.', 429);
      }
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to complete analysis', 500);
    }
  }

  /**
   * Retrieves a specific Career Gap report by its Mongo _id.
   */
  public async getReport(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { id } = req.params;
      if (!id) {
        return sendError(res, 'VALIDATION_ERROR', 'Report ID is required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const report = await CareerGapReport.findOne({ _id: id, userId: req.user.userId });
      if (!report) {
        return sendError(res, 'NOT_FOUND', 'Career gap report not found', 404);
      }

      return sendSuccess(res, report, 200, 'Career gap report retrieved');
    } catch (error: any) {
      logger.error('[Career Gap Controller] Failed to get report', error);
      return sendError(res, 'INTERNAL_ERROR', 'Failed to retrieve report', 500);
    }
  }
}

export const careerGapController = new CareerGapController();
export default careerGapController;
