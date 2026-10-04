import { Response } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { aiService } from '../services/ai.service';
import { improveBulletSchema } from '../validators/ai.validator';
import { sendError } from '@shared/apiResponse';
import { env } from '@config/env';

export const aiController = {
  async improveBullet(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      // Validate inputs
      const parsed = improveBulletSchema.safeParse(req.body);
      if (!parsed.success) {
        return sendError(
          res,
          'VALIDATION_ERROR',
          'Invalid AI suggestion payload',
          400,
          parsed.error.format()
        );
      }

      const { bullet, mode, type } = parsed.data;

      // Invoke the AI improvement service
      const suggestion = await aiService.improveBullet(bullet, mode, type, req.user.userId);

      // Return requested response format
      return res.status(200).json({
        success: true,
        data: {
          original: bullet,
          suggestion: suggestion,
        },
      });
    } catch (error: any) {
      console.error(error.stack || error);

      let statusCode = error.statusCode || 500;
      const msg = (error.message || '').toLowerCase();

      // Map error message patterns to HTTP status codes
      if (statusCode === 500) {
        if (
          msg.includes('429') ||
          msg.includes('quota') ||
          msg.includes('resource_exhausted') ||
          error.code === 'AI_RATE_LIMIT_EXCEEDED' ||
          error.code === 'AI_APP_DAILY_LIMIT_EXCEEDED'
        ) {
          statusCode = 429;
        } else if (msg.includes('401') || msg.includes('api key') || msg.includes('unauthorized') || msg.includes('authentication')) {
          statusCode = 401;
        } else if (msg.includes('503') || msg.includes('demand') || msg.includes('overload') || msg.includes('temporarily unavailable')) {
          statusCode = 503;
        } else if (msg.includes('504') || msg.includes('timeout') || msg.includes('timed out')) {
          statusCode = 504;
        }
      }

      if (statusCode === 429) {
        if (error.code === 'AI_APP_DAILY_LIMIT_EXCEEDED') {
          return sendError(
            res,
            'AI_APP_DAILY_LIMIT_EXCEEDED',
            `You have reached the app limit of ${env.AI_REWRITE_DAILY_LIMIT} AI rewrites for today. Please try again tomorrow.`,
            429
          );
        }

        const providerMessage = error.message && !/daily ai quota exhausted/i.test(error.message)
          ? error.message
          : 'The AI provider is temporarily rate-limited. Please try again in a few moments.';
        return sendError(res, 'AI_RATE_LIMIT_EXCEEDED', providerMessage, 429);
      }

      let userMessage = 'Unable to improve this content right now. Please try again.';
      if (statusCode === 401) {
        userMessage = 'AI authentication failed. Please check your API key configuration.';
      } else if (statusCode === 503) {
        userMessage = 'AI service temporarily unavailable. Please try again in a few moments.';
      } else if (statusCode === 504) {
        userMessage = 'AI service request timed out. Please try again in a few moments.';
      }

      return sendError(res, 'AI_ERROR', userMessage, statusCode);
    }
  },

  async getAuditReport(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }
      const report = aiService.getAuditReport();
      return res.status(200).json({
        success: true,
        data: report,
      });
    } catch (error: any) {
      console.error(error.stack || error);
      return sendError(res, 'INTERNAL_ERROR', error.message || 'Failed to fetch audit report', 500);
    }
  },
};
export default aiController;
