import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { jobsV2Service } from '../services/jobs-v2.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const jobsV2Controller = {
  /**
   * GET /api/jobs-v2/feed
   */
  async getFeed(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const query = req.query.query as string;
      const location = req.query.location as string;
      const workMode = req.query.workMode as 'REMOTE' | 'HYBRID' | 'ONSITE';
      const isRemote = req.query.isRemote === 'true' ? true : req.query.isRemote === 'false' ? false : undefined;
      const employmentType = req.query.employmentType as string;
      const experienceLevel = req.query.experienceLevel as string;
      const sortBy = (req.query.sortBy as any) || 'match';
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 12;

      const feed = await jobsV2Service.getPersonalizedFeed(userId, {
        query,
        location,
        workMode,
        isRemote,
        employmentType,
        experienceLevel,
        sortBy,
        page,
        limit,
      });

      return sendSuccess(res, feed, 200, 'Indexed jobs feed retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/jobs-v2/home-feed
   */
  async getHomeFeed(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const feed = await jobsV2Service.getHomeFeed(userId);
      return sendSuccess(res, feed, 200, 'Home page feed sections retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/jobs-v2/dashboard/intelligence
   */
  async getDashboardIntelligence(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const stats = await jobsV2Service.getCandidateDashboardStats(userId);
      return sendSuccess(res, stats, 200, 'Candidate career dashboard intelligence stats retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/jobs-v2/suggestions
   */
  async getSuggestions(req: AuthRequest, res: Response): Promise<any> {
    try {
      const q = (req.query.q || req.query.query || '') as string;
      const suggestions = await jobsV2Service.getSearchSuggestions(q);
      return sendSuccess(res, suggestions, 200, 'Search suggestions retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/jobs-v2/observability
   */
  async getObservability(req: AuthRequest, res: Response): Promise<any> {
    try {
      const metrics = await jobsV2Service.getObservabilityMetrics();
      return sendSuccess(res, metrics, 200, 'Jobs observability metrics retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/jobs-v2/company/:id
   */
  async getCompanyOverview(req: AuthRequest, res: Response): Promise<any> {
    try {
      const companyId = req.params.id as string;
      const company = await jobsV2Service.getCompanyOverview(companyId);
      if (!company) return sendError(res, 'NOT_FOUND', 'Company not found', 404);
      return sendSuccess(res, company, 200, 'Company overview retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/jobs-v2/role/:id
   */
  async getRoleOverview(req: AuthRequest, res: Response): Promise<any> {
    try {
      const roleId = req.params.id as string;
      const role = await jobsV2Service.getRoleOverview(roleId);
      if (!role) return sendError(res, 'NOT_FOUND', 'Role not found', 404);
      return sendSuccess(res, role, 200, 'Role overview retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/jobs-v2/:id/intelligence
   */
  async getJobIntelligence(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const jobId = req.params.id as string;
      const report = await jobsV2Service.getJobIntelligenceReport(jobId, userId);
      return sendSuccess(res, report, 200, 'Full AI Career Intelligence report retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/jobs-v2/:id
   */
  async getJob(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const jobId = req.params.id as string;
      const details = await jobsV2Service.getJobDetails(jobId, userId);
      return sendSuccess(res, details, 200, 'Job details and gap analysis retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/jobs-v2/:id/save
   */
  async saveJob(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const jobId = req.params.id as string;
      const savedApp = await jobsV2Service.saveJob(jobId, userId);
      return sendSuccess(res, savedApp, 200, 'Job saved and registered in Application Lifecycle Engine');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/jobs-v2/:id/unsave
   */
  async unsaveJob(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const jobId = req.params.id as string;
      const result = await jobsV2Service.unsaveJob(jobId, userId);
      return sendSuccess(res, result, 200, 'Job unsaved and state updated in ALE');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/jobs-v2/:id/apply
   */
  async applyJob(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const jobId = req.params.id as string;
      const appliedApp = await jobsV2Service.applyJob(jobId, userId);
      return sendSuccess(res, appliedApp, 200, 'Job application submitted and state updated in ALE');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/jobs-v2/:id/auto-apply
   */
  async autoApplyJob(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const jobId = req.params.id as string;
      const result = await jobsV2Service.autoApplyJob(jobId, userId);
      return sendSuccess(res, result, 200, 'Job submitted to Auto-Apply pipeline');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
