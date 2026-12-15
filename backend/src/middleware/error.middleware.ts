import type { NextFunction, Request, Response } from 'express';
import { ApiError, sendError } from '../utils/apiResponse';
import { env } from '../config/env';

export const notFoundHandler = (req: Request, res: Response): Response => {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND');
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.message, err.code, err.details);
  }

  // Mongoose duplicate key error
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: number }).code === 11000
  ) {
    return sendError(res, 409, 'A record with these details already exists', 'DUPLICATE_KEY');
  }

  // Mongoose cast / validation error
  if (err instanceof Error && err.name === 'CastError') {
    return sendError(res, 400, 'Invalid resource identifier', 'INVALID_ID');
  }

  if (err instanceof Error && err.name === 'ValidationError') {
    return sendError(res, 400, err.message, 'VALIDATION_ERROR');
  }

  const message =
    env.isProduction
      ? 'An unexpected server error occurred'
      : err instanceof Error
        ? err.message
        : 'An unexpected server error occurred';

  // if (!env.isProduction) {
  //   console.error('[API Error]', err);
  // }

  console.error('[API Error]', err);

  return sendError(res, 500, message, 'INTERNAL_SERVER_ERROR');
};
