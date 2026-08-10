import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { companyIntelligenceService } from '../services/company-intelligence.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const companyController = {
  /**
   * GET /api/company
   */
  async listCompanies(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const companies = await companyIntelligenceService.listCompanies(userId);
      return sendSuccess(res, companies, 200, 'Company profiles list retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/company/trending
   */
  async getTrending(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const trending = await companyIntelligenceService.getTrendingCompanies(userId);
      return sendSuccess(res, trending, 200, 'Trending hiring companies retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/company/compare
   */
  async compareCompanies(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const c1 = (req.query.c1 || 'Google') as string;
      const c2 = (req.query.c2 || 'Microsoft') as string;

      const comparison = await companyIntelligenceService.compareCompanies(c1, c2, userId);
      return sendSuccess(res, comparison, 200, `Side-by-side comparison retrieved for ${c1} vs ${c2}`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/company/:id
   */
  async getCompanyById(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const companyId = req.params.id as string;
      const profile = await companyIntelligenceService.getCompanyProfile(companyId, userId);
      return sendSuccess(res, profile, 200, `Company profile retrieved for ${companyId}`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/company/:id/jobs
   */
  async getCompanyJobs(req: AuthRequest, res: Response): Promise<any> {
    try {
      const companyId = req.params.id as string;
      const jobs = companyIntelligenceService.getCompanyJobs(companyId);
      return sendSuccess(res, jobs, 200, `Active jobs retrieved for ${companyId}`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/company/:id/match
   */
  async getCompanyMatch(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const companyId = req.params.id as string;
      const profile = await companyIntelligenceService.getCompanyProfile(companyId, userId);
      return sendSuccess(res, profile.candidateMatch, 200, `Candidate match retrieved for ${companyId}`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
