import { Response, NextFunction } from 'express';
import { AuthRequest } from '@domains/auth/middleware/auth.middleware';
import { aiUsageService } from '../services/ai-usage.service';
import { sendError } from '@shared/apiResponse';
import { env } from '@config/env';

export const aiUsageLimiter = (
  feature: string,
  limitEnvKey: keyof typeof env
) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<any> => {
    try {
      if (!req.user) {
        return sendError(res, 'UNAUTHORIZED', 'Not authenticated', 401);
      }

      const limitValue = env[limitEnvKey];
      if (typeof limitValue !== 'number') {
        return sendError(res, 'INTERNAL_ERROR', 'Invalid limit configuration', 500);
      }

      const limitResult = await aiUsageService.checkAndIncrement(
        req.user.userId,
        feature,
        limitValue
      );

      if (!limitResult.allowed) {
        return sendError(
          res,
          'RATE_LIMIT_EXCEEDED',
          `Daily limit of ${limitValue} requests for feature "${feature}" reached. Please try again tomorrow.`,
          429
        );
      }

      next();
    } catch (error: any) {
      next(error);
    }
  };
};
