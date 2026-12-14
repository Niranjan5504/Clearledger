import type { NextFunction, Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as authService from '../services/auth.service';
import { ApiError, sendSuccess } from '../utils/apiResponse';
import { clearAuthCookies, REFRESH_COOKIE_NAME, setAuthCookies } from '../utils/jwt';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.registerUser(req.body);
    setAuthCookies(req, res, result.accessToken, result.refreshToken);
    return sendSuccess(res, { user: result.user }, 'Account created successfully', 201);
  } catch (err) {
    return next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.loginUser(req.body);
    setAuthCookies(req, res, result.accessToken, result.refreshToken);
    return sendSuccess(res, { user: result.user }, 'Logged in successfully');
  } catch (err) {
    return next(err);
  }
};

export const logout = async (req: Request, res: Response) => {
  clearAuthCookies(req, res);
  return sendSuccess(res, null, 'Logged out successfully');
};

export const me = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = await authService.getCurrentUser(req.user!.id);
    return sendSuccess(res, data, 'Authenticated user retrieved');
  } catch (err) {
    return next(err);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token || typeof token !== 'string') {
      return next(new ApiError(401, 'Refresh token missing', 'UNAUTHORIZED'));
    }

    const result = await authService.refreshSession(token);
    setAuthCookies(req, res, result.accessToken, result.refreshToken);
    return sendSuccess(res, { user: result.user }, 'Session refreshed');
  } catch (err) {
    clearAuthCookies(req, res);
    return next(err);
  }
};
