import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { interviewIntelligenceService } from '../services/interview-intelligence.service';
import { sendSuccess, sendError } from '@shared/apiResponse';

export const interviewIntelligenceController = {
  /**
   * GET /api/interview/profile/:applicationId
   */
  async getProfile(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const applicationId = req.params.applicationId as string;
      const profile = await interviewIntelligenceService.getProfile(applicationId, userId);
      return sendSuccess(res, profile, 200, 'Interview Profile retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/interview/questions/:applicationId
   */
  async getQuestions(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const applicationId = req.params.applicationId as string;
      const questions = await interviewIntelligenceService.getQuestions(applicationId, userId);
      return sendSuccess(res, questions, 200, 'Grounded interview questions retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/interview/plan/:applicationId
   */
  async getPlan(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const applicationId = req.params.applicationId as string;
      const plan = await interviewIntelligenceService.getPlan(applicationId, userId);
      return sendSuccess(res, plan, 200, 'Interview preparation plan retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/interview/company-insights
   */
  async getCompanyInsights(req: AuthRequest, res: Response): Promise<any> {
    try {
      const companyName = (req.query.company || 'Google') as string;
      const roleTitle = (req.query.role || 'Software Engineer') as string;
      const insights = await interviewIntelligenceService.getCompanyInsights(companyName, roleTitle);
      return sendSuccess(res, insights, 200, `Company insights retrieved for ${companyName}`);
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * POST /api/interview/evaluate
   */
  async evaluateAnswer(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const { questionText, candidateAnswer, category } = req.body;

      if (!candidateAnswer || candidateAnswer.trim().length === 0) {
        return sendError(res, 'BAD_REQUEST', 'Candidate answer cannot be empty', 400);
      }

      const evaluation = interviewIntelligenceService.evaluateAnswer(
        userId,
        questionText || 'Technical Question',
        candidateAnswer,
        category || 'TECHNICAL'
      );

      return sendSuccess(res, evaluation, 200, 'Answer evaluation complete');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },

  /**
   * GET /api/interview/dashboard
   */
  async getDashboard(req: AuthRequest, res: Response): Promise<any> {
    try {
      const userId = req.user?.userId || 'default_candidate';
      const dashboard = await interviewIntelligenceService.getDashboard(userId);
      return sendSuccess(res, dashboard, 200, 'Interview Analytics Dashboard retrieved');
    } catch (err: any) {
      return sendError(res, 'INTERNAL_ERROR', err.message, 500);
    }
  },
};
