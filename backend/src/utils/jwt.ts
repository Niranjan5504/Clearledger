import type { Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface JwtPayload {
  sub: string;
  email: string;
  type: 'access' | 'refresh';
}

export const ACCESS_COOKIE_NAME = 'cl_access_token';
export const REFRESH_COOKIE_NAME = 'cl_refresh_token';

export const signAccessToken = (userId: string, email: string): string => {
  const options: SignOptions = {
    expiresIn: env.jwtAccessExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign({ sub: userId, email, type: 'access' }, env.jwtAccessSecret, options);
};

export const signRefreshToken = (userId: string, email: string): string => {
  const options: SignOptions = {
    expiresIn: env.jwtRefreshExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign({ sub: userId, email, type: 'refresh' }, env.jwtRefreshSecret, options);
};

export const verifyAccessToken = (token: string): JwtPayload => {
  const decoded = jwt.verify(token, env.jwtAccessSecret) as JwtPayload;
  if (decoded.type !== 'access') {
    throw new Error('Invalid token type');
  }
  return decoded;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  const decoded = jwt.verify(token, env.jwtRefreshSecret) as JwtPayload;
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type');
  }
  return decoded;
};

const getCookieOptions = (req: Request, maxAgeMs: number) => {
  const forwardedProto = req.get('x-forwarded-proto');
  const isHttps = req.secure || forwardedProto === 'https';

  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: (isHttps ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
};

export const setAuthCookies = (
  req: Request,
  res: Response,
  accessToken: string,
  refreshToken: string
): void => {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, getCookieOptions(req, 15 * 60 * 1000));
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(req, 7 * 24 * 60 * 60 * 1000));
};

export const clearAuthCookies = (req: Request, res: Response): void => {
  const forwardedProto = req.get('x-forwarded-proto');
  const isHttps = req.secure || forwardedProto === 'https';
  const baseOptions = {
    httpOnly: true,
    secure: isHttps,
    sameSite: (isHttps ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
  };
  res.clearCookie(ACCESS_COOKIE_NAME, baseOptions);
  res.clearCookie(REFRESH_COOKIE_NAME, baseOptions);
};
