import type { NextFunction, Request, Response } from 'express';
import { User } from '../models/User';
import { ApiError } from '../utils/apiResponse';
import { ACCESS_COOKIE_NAME, verifyAccessToken } from '../utils/jwt';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.cookies?.[ACCESS_COOKIE_NAME];
    if (!token || typeof token !== 'string') {
      return next(new ApiError(401, 'Authentication required', 'UNAUTHORIZED'));
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select('_id email').lean();
    if (!user) {
      return next(new ApiError(401, 'Session user no longer exists', 'UNAUTHORIZED'));
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
    };
    return next();
  } catch {
    return next(new ApiError(401, 'Invalid or expired session', 'TOKEN_EXPIRED'));
  }
};
