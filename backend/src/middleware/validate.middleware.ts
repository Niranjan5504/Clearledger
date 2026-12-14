import type { NextFunction, Request, Response } from 'express';
import { type ZodSchema } from 'zod';
import { ApiError } from '../utils/apiResponse';

export const validateBody = <T>(schema: ZodSchema<T>) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      return next(
        new ApiError(
          400,
          firstIssue?.message || 'Invalid request payload',
          'VALIDATION_ERROR',
          result.error.flatten().fieldErrors
        )
      );
    }
    req.body = result.data;
    return next();
  };
};

export const validateQuery = <T>(schema: ZodSchema<T>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      return next(
        new ApiError(
          400,
          firstIssue?.message || 'Invalid query parameters',
          'VALIDATION_ERROR',
          result.error.flatten().fieldErrors
        )
      );
    }
    res.locals.query = result.data;
    return next();
  };
};
