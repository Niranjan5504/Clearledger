import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as reportService from '../services/report.service';
import { sendSuccess } from '../utils/apiResponse';

const extractRange = (req: AuthenticatedRequest) => ({
  startDate: typeof req.query.startDate === 'string' ? req.query.startDate : undefined,
  endDate: typeof req.query.endDate === 'string' ? req.query.endDate : undefined,
  month: typeof req.query.month === 'string' ? req.query.month : undefined,
});

export const daily = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = await reportService.getDailyReport(req.user!.id, extractRange(req));
    return sendSuccess(res, data, 'Daily report retrieved');
  } catch (err) {
    return next(err);
  }
};

export const weekly = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = await reportService.getWeeklyReport(req.user!.id, extractRange(req));
    return sendSuccess(res, data, 'Weekly report retrieved');
  } catch (err) {
    return next(err);
  }
};

export const monthly = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;
    const data = await reportService.getMonthlyReport(req.user!.id, month);
    return sendSuccess(res, data, 'Monthly report retrieved');
  } catch (err) {
    return next(err);
  }
};

export const categoryWise = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await reportService.getCategoryWiseReport(req.user!.id, extractRange(req));
    return sendSuccess(res, data, 'Category-wise report retrieved');
  } catch (err) {
    return next(err);
  }
};

export const comparison = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = await reportService.getComparisonReport(req.user!.id, extractRange(req));
    return sendSuccess(res, data, 'Comparison report retrieved');
  } catch (err) {
    return next(err);
  }
};
