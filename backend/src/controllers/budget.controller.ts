import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as budgetService from '../services/budget.service';
import { sendSuccess } from '../utils/apiResponse';

export const create = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await budgetService.createBudget(req.user!.id, req.body);
    return sendSuccess(res, item, 'Monthly budget saved', 201);
  } catch (err) {
    return next(err);
  }
};

export const list = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;
    const items = await budgetService.listBudgets(req.user!.id, month);
    return sendSuccess(res, items, 'Budgets retrieved');
  } catch (err) {
    return next(err);
  }
};

export const update = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await budgetService.updateBudget(
      req.user!.id,
      String(req.params.id),
      req.body.monthlyLimit
    );
    return sendSuccess(res, item, 'Budget updated');
  } catch (err) {
    return next(err);
  }
};

export const remove = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await budgetService.deleteBudget(req.user!.id, String(req.params.id));
    return sendSuccess(res, result, 'Budget deleted');
  } catch (err) {
    return next(err);
  }
};

export const overview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const month = typeof req.query.month === 'string' ? req.query.month : undefined;
    const data = await budgetService.getBudgetOverview(req.user!.id, month);
    return sendSuccess(res, data, 'Budget overview retrieved');
  } catch (err) {
    return next(err);
  }
};
