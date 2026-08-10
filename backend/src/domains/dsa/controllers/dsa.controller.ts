import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { Resume } from '../../resume/models/Resume';
import { DSAReport } from '../models/dsa-report.model';
import { dsaService } from '../services/dsa.service';
import { sendSuccess, sendError } from '@shared/apiResponse';
import { aiUsageService } from '@domains/ai/services/ai-usage.service';
import { logger } from '@shared/logger';
import { pieService } from '@domains/pie/services/pie.service';

export class DSAController {
  /**
   * Generates or retrieves a cached DSA personalized preparation roadmap.
   */
  public async generate(req: AuthRequest, res: Response): Promise<any> {
    try {
      let {
        resumeId,
        targetCompany,
        targetRole,
        experienceLevel,
        jobDescription,
        sourceInterviewPrepId,
        sourceCareerGapId,
        forceGenerate
      } = req.body;

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      // Prefill if needed
      if ((!resumeId || !jobDescription || !targetCompany || !targetRole) && (sourceInterviewPrepId || sourceCareerGapId)) {
        const prefill = await dsaService.getPrefillData(sourceInterviewPrepId, sourceCareerGapId);
        if (prefill) {
          if (!resumeId) resumeId = prefill.resumeId;
          if (!jobDescription) jobDescription = prefill.jobDescription;
          if (!targetCompany) targetCompany = prefill.targetCompany;
          if (!targetRole) targetRole = prefill.targetRole;
        }
      }

      if (!resumeId || !targetCompany || !targetRole || !experienceLevel) {
        return sendError(
          res,
          'VALIDATION_ERROR',
          'resumeId, targetCompany, targetRole, and experienceLevel are required',
          400
        );
      }

      // 1. Fetch and verify ownership of the Resume
      const resume = await Resume.findOne({ _id: resumeId, userId: req.user.userId });
      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      const resumeHash = dsaService.generateResumeHash(resume as any);

      // 2. Cache Check (before rate limiting)
      if (!forceGenerate) {
        const cached = await dsaService.getCachedReportV3(
          req.user.userId,
          targetCompany,
          targetRole,
          experienceLevel,
          resumeHash
        );
        if (cached) {
          logger.info('[DSA Controller] Report loaded from cache', { targetCompany, targetRole, experienceLevel });
          return sendSuccess(res, cached, 200, 'DSA preparation report loaded from cache');
        }
      }

      // 3. Rate Limit Check (Only on cache miss)
      const dailyLimit = 20; // Default limit for DSA feature
      const limitResult = await aiUsageService.checkAndIncrement(
        req.user.userId,
        'dsa',
        dailyLimit
      );

      if (!limitResult.allowed) {
        logger.warn('[DSA Controller] Rate limit exceeded', {
          userId: req.user.userId,
          limit: dailyLimit
        });
        return sendError(
          res,
          'RATE_LIMIT_EXCEEDED',
          `Daily limit of ${dailyLimit} requests for "dsa" prep reached. Please try again tomorrow.`,
          429
        );
      }

      // 4. Generate report via AI and backend logic
      const report = await dsaService.generateV3(
        req.user.userId,
        resume as any,
        targetCompany,
        targetRole,
        experienceLevel,
        jobDescription,
        sourceInterviewPrepId,
        sourceCareerGapId
      );

      const pieRecommendations = await pieService.getRecommendations(req.user.userId);
      await pieService.publishEvent({
        type: 'DSAProgressUpdated',
        candidateId: req.user.userId,
        sourceModule: 'dsa',
        timestamp: new Date().toISOString(),
        payload: {
          reportId: report._id.toString(),
          topics: pieRecommendations.topics,
        },
        signal: {
          category: 'dsa',
          sourceModule: 'dsa',
          payload: {
            keywords: pieRecommendations.topics.map((topic) => topic.topic),
          }
        }
      });

      return sendSuccess(res, { ...report.toObject(), pieRecommendations: pieRecommendations.topics }, 200, 'DSA preparation report generated successfully');
    } catch (error: any) {
      logger.error('[DSA Controller] Failed to generate report', error);
      if (
        error.statusCode === 429 ||
        error.status === 429 ||
        error.code === 'AI_RATE_LIMIT_EXCEEDED' ||
        (error.message && error.message.includes('429'))
      ) {
        return sendError(res, 'AI_RATE_LIMIT_EXCEEDED', 'Daily AI quota exhausted. Please try again later.', 429);
      }
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to complete DSA roadmap generation', 500);
    }
  }

  /**
   * Generates the next sequential question set for a report.
   */
  public async generateNextSet(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { id } = req.params; // reportId
      if (!id) {
        return sendError(res, 'VALIDATION_ERROR', 'Report ID is required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const report = await dsaService.generateNextSet(id as string, req.user.userId);
      return sendSuccess(res, report, 200, 'Next question set generated successfully');
    } catch (error: any) {
      logger.error('[DSA Controller] Failed to generate next set', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to generate next set', 500);
    }
  }

  /**
   * Generates an infinite topic-specific practice set.
   */
  public async generateTopicPractice(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { reportId, topic } = req.body;
      if (!reportId || !topic) {
        return sendError(res, 'VALIDATION_ERROR', 'reportId and topic are required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const report = await dsaService.generateTopicPractice(req.user.userId, reportId, topic);
      return sendSuccess(res, report, 200, 'Topic practice set generated successfully');
    } catch (error: any) {
      logger.error('[DSA Controller] Failed to generate topic practice set', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to generate topic practice set', 500);
    }
  }

  /**
   * Generates a company-focused practice set.
   */
  public async generateCompanyPractice(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { reportId } = req.body;
      if (!reportId) {
        return sendError(res, 'VALIDATION_ERROR', 'reportId is required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const report = await dsaService.generateCompanyPractice(req.user.userId, reportId);
      return sendSuccess(res, report, 200, 'Company practice set generated successfully');
    } catch (error: any) {
      logger.error('[DSA Controller] Failed to generate company practice set', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to generate company practice set', 500);
    }
  }

  /**
   * Updates question status.
   */
  public async updateQuestionStatus(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { id } = req.params; // reportId
      const { questionTitle, status } = req.body;
      if (!id || !questionTitle || !status) {
        return sendError(res, 'VALIDATION_ERROR', 'reportId (id), questionTitle, and status are required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const report = await dsaService.updateQuestionStatus(req.user.userId, id as string, questionTitle, status);
      return sendSuccess(res, report, 200, 'Question status updated successfully');
    } catch (error: any) {
      logger.error('[DSA Controller] Failed to update question status', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to update question status', 500);
    }
  }

  /**
   * Retrieves all question history.
   */
  public async getHistory(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const history = await dsaService.getHistory(req.user.userId);
      return sendSuccess(res, history, 200, 'User question history retrieved successfully');
    } catch (error: any) {
      logger.error('[DSA Controller] Failed to retrieve question history', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to retrieve question history', 500);
    }
  }

  /**
   * Retrieves a specific DSA report by ID.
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

      const report = await DSAReport.findOne({ _id: id, userId: req.user.userId });
      if (!report) {
        return sendError(res, 'NOT_FOUND', 'DSA prep report not found', 404);
      }

      return sendSuccess(res, report, 200, 'DSA prep report retrieved');
    } catch (error: any) {
      logger.error('[DSA Controller] Failed to retrieve report', error);
      return sendError(res, 'INTERNAL_ERROR', 'Failed to retrieve report', 500);
    }
  }
}

export const dsaController = new DSAController();
export default dsaController;
