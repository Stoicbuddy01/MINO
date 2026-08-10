import { Request, Response, NextFunction } from 'express';
import { sendError } from '@shared/apiResponse';
import { logger } from '@shared/logger';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: any;
}

export const errorHandler = (err: AppError, req: Request, res: Response, next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'An unexpected error occurred';

  logger.error(`${code}: ${message}`, { statusCode, details: err.details });

  sendError(res, code, message, statusCode, err.details);
};

export const notFoundHandler = (req: Request, res: Response) => {
  sendError(res, 'NOT_FOUND', `Route ${req.method} ${req.path} not found`, 404);
};
