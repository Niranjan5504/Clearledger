import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { isDatabaseReady } from '../config/database';
import { ApiError } from '../utils/apiResponse';

export const requireDatabase = (_req: Request, _res: Response, next: NextFunction): void => {
  if (!isDatabaseReady()) {
    const message = env.isMongoConfigured
      ? 'Database connection is currently unavailable. Please check your MongoDB Atlas network access and credentials.'
      : 'MongoDB Atlas is not configured yet. Add MONGODB_URI to backend/.env to enable data persistence.';
    return next(new ApiError(503, message, 'DATABASE_UNAVAILABLE'));
  }
  return next();
};
