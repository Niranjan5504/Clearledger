import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as dashboardService from '../services/dashboard.service';
import { sendSuccess } from '../utils/apiResponse';

export const getSummary = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;
    const data = await dashboardService.getDashboardSummary(req.user!.id, month);
    return sendSuccess(res, data, 'Dashboard summary retrieved');
  } catch (err) {
    return next(err);
  }
};

export const getRecentTransactions = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 8;
    const typeParam = req.query.type;
    const type =
      typeParam === 'expense' || typeParam === 'income' || typeParam === 'all' ? typeParam : 'all';
    const data = await dashboardService.getRecentTransactions(req.user!.id, limit, type);
    return sendSuccess(res, data, 'Recent transactions retrieved');
  } catch (err) {
    return next(err);
  }
};

export const getSpendingChart = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;
    const data = await dashboardService.getSpendingChart(req.user!.id, month);
    return sendSuccess(res, data, 'Spending chart data retrieved');
  } catch (err) {
    return next(err);
  }
};

export const getInsights = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;
    const data = await dashboardService.getDashboardInsights(req.user!.id, month);
    return sendSuccess(res, data, 'Dashboard insights retrieved');
  } catch (err) {
    return next(err);
  }
};
