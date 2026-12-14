import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/apiResponse';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export const csrfProtection = (req: Request, _res: Response, next: NextFunction): void => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  // Allow non-browser API clients (e.g. curl/Postman) that do not send cookies,
  // or requests bearing explicit same-origin / allowed origin / custom header.
  const hasSessionCookie = Boolean(req.cookies && Object.keys(req.cookies).length > 0);
  if (!hasSessionCookie) {
    return next();
  }

  if (req.get('X-Requested-With') === 'ClearLedger') {
    return next();
  }

  const origin = req.get('origin');
  const host = req.get('x-forwarded-host') || req.get('host');
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const allowedClientHost = new URL(env.clientUrl).host;
      if (originHost === host || originHost === allowedClientHost) {
        return next();
      }
    } catch {
      return next(new ApiError(403, 'Invalid request origin', 'CSRF_REJECTED'));
    }
  }

  return next(new ApiError(403, 'Cross-site request blocked', 'CSRF_REJECTED'));
};
