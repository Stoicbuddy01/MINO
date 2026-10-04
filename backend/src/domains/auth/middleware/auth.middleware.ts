import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { sendError } from '@shared/apiResponse';
import { authService } from '../services/auth.service';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token =
      req.cookies?.access_token ||
      (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : undefined);

    if (!token) {
      return sendError(res, 'UNAUTHORIZED', 'Authentication is required', 401);
    }

    try {
      const payload = verifyToken(token);
      const user = await authService.getUserById(payload.userId);

      if (user) {
        req.user = {
          userId: payload.userId,
          email: payload.email,
        };
      } else {
        return sendError(res, 'UNAUTHORIZED', 'Session is no longer valid', 401);
      }
    } catch {
      return sendError(res, 'UNAUTHORIZED', 'Invalid or expired session', 401);
    }

    next();
  } catch (error) {
    return sendError(res, 'UNAUTHORIZED', 'Authentication failed', 401);
  }
};

export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token =
      req.cookies?.access_token ||
      (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : undefined);

    if (token) {
      try {
        const payload = verifyToken(token);
        const user = await authService.getUserById(payload.userId);

        if (user) {
          req.user = {
            userId: payload.userId,
            email: payload.email,
          };
        }
      } catch {
        // Fallback guest user
      }
    }
  } catch {
    // Silent fail for optional auth
  }

  next();
};
