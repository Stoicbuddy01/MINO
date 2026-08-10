import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { recruiterPortalService } from '../services/recruiter-portal.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const recruiterPortalController = {
  /**
   * GET /api/recruiter-portal/jobs
   */
  async getJobs(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const jobs = await recruiterPortalService.getOrganizationJobs();
      return sendSuccess(res, jobs, 200, 'Organization jobs retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/recruiter-portal/jobs
   */
  async createJob(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const newJob = await recruiterPortalService.createJob('org_default', req.body);
      return sendSuccess(res, newJob, 201, 'Job posting created and published');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/recruiter-portal/pipeline/:jobId
   */
  async getPipeline(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const jobId = req.params.jobId as string;
      const pipeline = await recruiterPortalService.getCandidatePipeline(jobId);
      return sendSuccess(res, pipeline, 200, 'Candidate pipeline retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/recruiter-portal/pipeline/:appId/stage
   */
  async updateStage(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const appId = req.params.appId as string;
      const { nextStage } = req.body;
      const updated = await recruiterPortalService.updateCandidateStage(appId, nextStage);
      return sendSuccess(res, updated, 200, 'Candidate pipeline stage updated in ALE');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/recruiter-portal/candidates/:id/ai-summary
   */
  async getAISummary(req: AuthRequest, res: Response): Promise<any> {
    try {
      if (!req.user) return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      const candidateId = req.params.id as string;
      const summary = await recruiterPortalService.getAICandidateSummary(candidateId);
      return sendSuccess(res, summary, 200, 'AI candidate summary generated');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
