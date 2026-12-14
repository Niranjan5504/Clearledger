import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as incomeService from '../services/income.service';
import { sendSuccess } from '../utils/apiResponse';

export const create = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await incomeService.createIncome(req.user!.id, req.body);
    return sendSuccess(res, item, 'Income recorded', 201);
  } catch (err) {
    return next(err);
  }
};

export const list = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const query = res.locals.query as incomeService.ListIncomeFilter;
    const data = await incomeService.listIncome(req.user!.id, query);
    return sendSuccess(res, data, 'Income records retrieved');
  } catch (err) {
    return next(err);
  }
};

export const getById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await incomeService.getIncomeById(req.user!.id, String(req.params.id));
    return sendSuccess(res, item, 'Income record retrieved');
  } catch (err) {
    return next(err);
  }
};

export const update = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await incomeService.updateIncome(req.user!.id, String(req.params.id), req.body);
    return sendSuccess(res, item, 'Income updated');
  } catch (err) {
    return next(err);
  }
};

export const remove = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await incomeService.deleteIncome(req.user!.id, String(req.params.id));
    return sendSuccess(res, result, 'Income deleted');
  } catch (err) {
    return next(err);
  }
};
