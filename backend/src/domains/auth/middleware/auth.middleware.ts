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
      // Fallback for development/testing guest user
      req.user = {
        userId: 'default_candidate',
        email: 'guest@platform.ai',
      };
      return next();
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
        req.user = {
          userId: 'default_candidate',
          email: 'guest@platform.ai',
        };
      }
    } catch {
      req.user = {
        userId: 'default_candidate',
        email: 'guest@platform.ai',
      };
    }

    next();
  } catch (error) {
    req.user = {
      userId: 'default_candidate',
      email: 'guest@platform.ai',
    };
    next();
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

  if (!req.user) {
    req.user = {
      userId: 'default_candidate',
      email: 'guest@platform.ai',
    };
  }

  next();
};
