import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { Resume } from '../../resume/models/Resume';
import { TailoringReport } from '../models/tailoring-report.model';
import { tailoringService } from '../services/tailoring.service';
import { sendSuccess, sendError } from '@shared/apiResponse';
import { logger } from '@shared/logger';
import { atsService } from '@domains/ats/services/ats.service';
import { atsMatcherService } from '@domains/ats/services/ats-matcher.service';
import { pieService } from '@domains/pie/services/pie.service';

export class TailoringController {
  /**
   * Analyzes the match between a resume and a job description programmatically.
   * Runs local keyword extraction and overlap matching without hitting the AI model.
   */
  public async analyze(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { resumeId, jobDescription } = req.body;
      if (!resumeId || !jobDescription || !jobDescription.trim()) {
        return sendError(res, 'VALIDATION_ERROR', 'resumeId and jobDescription are required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const resume = await Resume.findOne({ _id: resumeId, userId: req.user.userId });
      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      const resumeSkills = [
        ...(resume.skills || []).flatMap((cat) => cat.skills || []),
        ...(resume.experience || []).flatMap((exp) => exp.technologies || []),
        ...(resume.projects || []).flatMap((proj) => proj.technologies || []),
      ].filter(Boolean);

      const localAnalysis = atsService.analyzeLocal(resume as any, jobDescription);

      const matchResult = atsMatcherService.computeReport(
        resume as any,
        resumeSkills,
        localAnalysis.requiredSkills,
        localAnalysis.preferredSkills,
        [],
        localAnalysis.experienceRating,
        localAnalysis.projectRating,
        localAnalysis.annotations
      );

      const analysisResult = {
        matchScore: matchResult.atsScore,
        matchingSkills: matchResult.exactMatches,
        missingSkills: matchResult.missingSkills,
        criticalGaps: matchResult.missingSkills,
      };

      return sendSuccess(res, analysisResult, 200, 'Tailoring match analysis completed');
    } catch (error: any) {
      logger.error('[Tailoring Controller] Analysis failed', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Analysis failed', 500);
    }
  }

  /**
   * Generates a tailored version of a resume for a specific Job Description.
   * Leverages caching and optimized double-scoring.
   */
  public async generate(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { resumeId, jobDescription } = req.body;
      if (!resumeId || !jobDescription || !jobDescription.trim()) {
        return sendError(res, 'VALIDATION_ERROR', 'resumeId and jobDescription are required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const resume = await Resume.findOne({ _id: resumeId, userId: req.user.userId });
      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      const resumeHash = tailoringService.generateResumeHash(resume as any);
      const jdHash = tailoringService.generateJobDescriptionHash(jobDescription);

      // Cache Check
      const cachedReport = await tailoringService.getCachedReport(resumeId, jdHash, resumeHash);
      if (cachedReport) {
        logger.info('[Tailoring Controller] Tailoring report loaded from cache', { resumeId, jdHash });
        return sendSuccess(res, cachedReport, 200, 'Tailoring loaded from cache');
      }

      // Generate tailoring via provider chain (primary → fallback)
      const generated = await tailoringService.generate(resume as any, jobDescription, req.user.userId);

      // Create new report — persists actual provider and model that succeeded
      const report = await TailoringReport.create({
        resumeId,
        userId: req.user.userId,
        resumeHash,
        jobDescription,
        jobDescriptionHash: jdHash,
        tailoredSummary: generated.result.tailoredSummary,
        experienceChanges: generated.result.experienceChanges,
        projectChanges: generated.result.projectChanges,
        tailoringScore: generated.result.tailoringScore,
        changes: generated.result.changes,
        confidence: generated.result.confidence,
        appliedChangeIds: [],
        status: 'generated',
        promptVersion: generated.promptVersion,
        analysisProvider: generated.provider,
        analysisModel: generated.model,
      });

      await pieService.publishEvent({
        type: 'ResumeTailored',
        candidateId: req.user.userId,
        sourceModule: 'tailoring',
        timestamp: new Date().toISOString(),
        payload: {
          resumeId,
          tailoringReportId: report._id.toString(),
          tailoringScore: generated.result.tailoringScore,
        },
        signal: {
          category: 'resume',
          sourceModule: 'tailoring',
          payload: {
            resumeScore: generated.result.tailoringScore.afterScore,
            atsScore: generated.result.tailoringScore.afterScore,
            grammarScore: 92,
            keywords: generated.result.changes.map((change) => (change as any).keyword || change.id).filter(Boolean),
            formattingScore: 88,
            weakSections: ['Summary'],
            strongSections: ['Experience', 'Projects'],
          }
        }
      });

      logger.info('[Tailoring Controller] Tailoring report generated successfully', {
        reportId: report._id,
        provider: generated.provider,
        model: generated.model,
        beforeScore: report.tailoringScore.beforeScore,
        afterScore: report.tailoringScore.afterScore,
      });

      return sendSuccess(res, report, 200, 'Tailoring recommendations generated');
    } catch (error: any) {
      logger.error('[Tailoring Controller] Generation failed', error);

      // Both providers unavailable
      if (error.code === 'AI_PROVIDER_UNAVAILABLE' || error.name === 'AIProviderUnavailableError') {
        return sendError(res, 'AI_PROVIDER_UNAVAILABLE', 'AI service is temporarily unavailable. Please try again later.', 503);
      }

      // Rate limit from a single provider (before fallback chain is reached)
      if (error.statusCode === 429 || error.status === 429 || error.code === 'AI_RATE_LIMIT_EXCEEDED') {
        return sendError(res, 'AI_RATE_LIMIT_EXCEEDED', 'Daily AI quota exhausted. Please try again later.', 429);
      }

      return sendError(res, 'INTERNAL_ERROR', error.message || 'Generation failed', 500);
    }
  }

  /**
   * Retrieves a specific tailoring report by its database ID.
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

      const report = await TailoringReport.findOne({ _id: id, userId: req.user.userId });
      if (!report) {
        return sendError(res, 'NOT_FOUND', 'Tailoring report not found', 404);
      }

      return sendSuccess(res, report, 200, 'Tailoring report retrieved');
    } catch (error: any) {
      logger.error('[Tailoring Controller] Failed to retrieve report', error);
      return sendError(res, 'INTERNAL_ERROR', 'Failed to retrieve tailoring report', 500);
    }
  }

  /**
   * Applies selected/accepted changes to the Resume JSON, preserving status.
   */
  public async apply(req: AuthRequest, res: Response): Promise<any> {
    try {
      const { resumeId, tailoringReportId, acceptedChangeIds } = req.body;
      if (!resumeId || !tailoringReportId || !Array.isArray(acceptedChangeIds)) {
        return sendError(res, 'VALIDATION_ERROR', 'resumeId, tailoringReportId, and acceptedChangeIds (array) are required', 400);
      }

      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const resume = await Resume.findOne({ _id: resumeId, userId: req.user.userId });
      if (!resume) {
        return sendError(res, 'NOT_FOUND', 'Resume not found', 404);
      }

      const report = await TailoringReport.findOne({ _id: tailoringReportId, userId: req.user.userId });
      if (!report) {
        return sendError(res, 'NOT_FOUND', 'Tailoring report not found', 404);
      }

      const acceptedChanges = report.changes.filter((c) => acceptedChangeIds.includes(c.id));

      for (const change of acceptedChanges) {
        if (change.type === 'summary') {
          if (resume.personalInfo) {
            resume.personalInfo.summary = change.suggested;
          }
          resume.summary = change.suggested;
        } else if (change.type === 'experience') {
          // Format is: experience:<experienceId>:<bulletId>
          const parts = change.id.split(':');
          const expId = parts[1];
          const bulletId = parts[2];
          const expItem = resume.experience.find((e) => e._id === expId);
          if (expItem) {
            const bulletItem = expItem.bullets.find((b) => b._id === bulletId);
            if (bulletItem) {
              bulletItem.text = change.suggested;
            }
          }
        } else if (change.type === 'project') {
          // Format is: project:<projectId>:description
          const parts = change.id.split(':');
          const projId = parts[1];
          const projItem = (resume.projects || []).find((p) => p._id === projId);
          if (projItem) {
            projItem.description = change.suggested;
          }
        }
      }

      // Save updated resume
      await resume.save();

      // Update appliedChangeIds on the report
      const newAppliedIds = Array.from(new Set([...report.appliedChangeIds, ...acceptedChangeIds]));
      report.appliedChangeIds = newAppliedIds;

      // Determine new report status
      const totalChangesCount = report.changes.length;
      const appliedCount = newAppliedIds.filter(id => report.changes.some(c => c.id === id)).length;

      if (appliedCount === 0) {
        report.status = 'generated';
      } else if (appliedCount >= totalChangesCount) {
        report.status = 'fully_applied';
      } else {
        report.status = 'partially_applied';
      }

      await report.save();

      logger.info('[Tailoring Controller] Applied changes to resume', {
        resumeId,
        reportId: tailoringReportId,
        appliedCount,
        status: report.status,
      });

      await pieService.publishEvent({
        type: 'ResumeTailored',
        candidateId: req.user.userId,
        sourceModule: 'tailoring',
        timestamp: new Date().toISOString(),
        payload: {
          resumeId,
          tailoringReportId: report._id.toString(),
          acceptedChangeIds,
        },
        signal: {
          category: 'resume',
          sourceModule: 'tailoring',
          payload: {
            resumeScore: 90,
            atsScore: 90,
            grammarScore: 92,
            keywords: acceptedChanges.map((change) => (change as any).recommended || change.suggested).filter(Boolean),
            formattingScore: 88,
            weakSections: ['Summary'],
            strongSections: ['Experience', 'Projects'],
          }
        }
      });

      return sendSuccess(res, resume, 200, 'Changes applied successfully');
    } catch (error: any) {
      logger.error('[Tailoring Controller] Failed to apply changes', error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to apply changes', 500);
    }
  }
}

export const tailoringController = new TailoringController();
export default tailoringController;
