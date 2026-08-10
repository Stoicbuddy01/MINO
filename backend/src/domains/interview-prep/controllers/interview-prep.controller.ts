import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { Resume } from '../../resume/models/Resume';
import { InterviewPrepReport } from '../models/interview-prep-report.model';
import { interviewPrepService } from '../services/interview-prep.service';
import { sendSuccess, sendError } from '@shared/apiResponse';
import { aiUsageService } from '@domains/ai/services/ai-usage.service';
import { env } from '@config/env';
import { logger } from '@shared/logger';
import { pieService } from '@domains/pie/services/pie.service';

export class InterviewPrepController {
  /**
   * Generates or retrieves a cached interview prep report.
   * Enforces rate limiting only on cache miss.
   */
  public async generate(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { resumeId, jobDescription, forceGenerate } = req.body;
      if (!resumeId || !jobDescription || typeof jobDescription !== 'string') {
        return sendError(
          res,
          'VALIDATION_ERROR',
          'resumeId and jobDescription text are required',
          400
        );
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      // 1. Fetch and verify ownership of the Resume
      const resume = await Resume.findOne({ _id: resumeId, userId: req.user.userId });
      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      const resumeHash = interviewPrepService.generateResumeHash(resume as any);
      const jdHash = interviewPrepService.generateJobDescriptionHash(jobDescription);

      // 2. Cache Check (First action before any rate limiting)
      let cached = null;
      if (forceGenerate) {
        cached = await interviewPrepService.getCachedReport(resumeId, jdHash, resumeHash, true);
      } else {
        cached = await interviewPrepService.getCachedReport(resumeId, jdHash, resumeHash, false);
        if (!cached) {
          cached = await interviewPrepService.getCachedReport(resumeId, jdHash, resumeHash, true);
        }
      }

      if (cached) {
        logger.info('[Interview Prep Controller] Report loaded from cache', { resumeId, jdHash, questionsGenerated: cached.questionsGenerated });
        return sendSuccess(res, cached, 200, 'Interview prep report loaded from cache');
      }

      // 3. Rate Limit Check (Only on cache miss)
      const limitResult = await aiUsageService.checkAndIncrement(
        req.user.userId,
        'interview-prep',
        env.INTERVIEW_PREP_DAILY_LIMIT
      );

      if (!limitResult.allowed) {
        logger.warn('[Interview Prep Controller] Rate limit exceeded', {
          userId: req.user.userId,
          limit: env.INTERVIEW_PREP_DAILY_LIMIT
        });
        return sendError(
          res,
          'RATE_LIMIT_EXCEEDED',
          `Daily limit of ${env.INTERVIEW_PREP_DAILY_LIMIT} requests for "interview-prep" reached. Please try again tomorrow.`,
          429
        );
      }

      // 4. Generate report via AI Provider Chain
      const generation = await interviewPrepService.generate(resume as any, jobDescription, !!forceGenerate);

      // 5. Persist report to database
      const report = await InterviewPrepReport.create({
        userId: req.user.userId,
        resumeId,
        jobDescription,
        jobDescriptionHash: jdHash,
        resumeHash,
        technicalQuestions: generation.result.technicalQuestions,
        resumeQuestions: generation.result.resumeQuestions,
        behavioralQuestions: generation.result.behavioralQuestions,
        transitionQuestions: generation.result.transitionQuestions,
        alignment: generation.result.alignment,
        confidence: generation.result.confidence,
        reason: generation.result.reason,
        roleMismatch: generation.result.roleMismatch,
        message: generation.result.message,
        questionsGenerated: generation.result.questionsGenerated,
        generationMode: generation.result.generationMode,
        analysisProvider: generation.provider,
        analysisModel: generation.model,
        promptVersion: generation.promptVersion,
      });

      const pieWeakAreas = await pieService.getRecommendations(req.user.userId);
      await pieService.publishEvent({
        type: 'InterviewCompleted',
        candidateId: req.user.userId,
        sourceModule: 'interview-prep',
        timestamp: new Date().toISOString(),
        payload: {
          reportId: report._id.toString(),
          alignment: generation.result.alignment,
          weakAreas: pieWeakAreas.weakAreas,
        },
        signal: {
          category: 'interview',
          sourceModule: 'interview-prep',
          payload: {
            keywords: pieWeakAreas.weakAreas.map((item) => item.area),
          }
        }
      });

      logger.info('[Interview Prep Controller] Report generated successfully', {
        reportId: report._id,
        resumeId,
        alignment: generation.result.alignment,
        roleMismatch: generation.result.roleMismatch
      });

      return sendSuccess(res, report, 200, 'Interview prep report generated successfully');
    } catch (error: any) {
      logger.error('[Interview Prep Controller] Failed to generate report', error);
      if (error.statusCode === 429 || error.status === 429 || error.code === 'AI_RATE_LIMIT_EXCEEDED' || (error.message && error.message.includes('429'))) {
        return sendError(res, 'AI_RATE_LIMIT_EXCEEDED', 'Daily AI quota exhausted. Please try again later.', 429);
      }
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to complete interview prep analysis', 500);
    }
  }

  /**
   * Retrieves a specific Interview Prep report by its Mongo _id.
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

      const report = await InterviewPrepReport.findOne({ _id: id, userId: req.user.userId });
      if (!report) {
        return sendError(res, 'NOT_FOUND', 'Interview prep report not found', 404);
      }

      return sendSuccess(res, report, 200, 'Interview prep report retrieved');

    } catch (error: any) {
      logger.error('[Interview Prep Controller] Failed to retrieve report', error);
      return sendError(res, 'INTERNAL_ERROR', 'Failed to retrieve report', 500);
    }
  }
}

export const interviewPrepController = new InterviewPrepController();
export default interviewPrepController;
