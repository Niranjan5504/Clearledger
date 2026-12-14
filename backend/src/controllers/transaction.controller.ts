import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as transactionService from '../services/transaction.service';
import { sendSuccess } from '../utils/apiResponse';

export const create = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await transactionService.createExpense(req.user!.id, req.body);
    return sendSuccess(res, item, 'Expense recorded', 201);
  } catch (err) {
    return next(err);
  }
};

export const list = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const query = res.locals.query as transactionService.ListTransactionFilter;
    const data = await transactionService.listTransactions(req.user!.id, query);
    return sendSuccess(res, data, 'Transactions retrieved');
  } catch (err) {
    return next(err);
  }
};

export const getById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await transactionService.getTransactionById(req.user!.id, String(req.params.id));
    return sendSuccess(res, item, 'Transaction retrieved');
  } catch (err) {
    return next(err);
  }
};

export const update = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await transactionService.updateTransaction(
      req.user!.id,
      String(req.params.id),
      req.body
    );
    return sendSuccess(res, item, 'Expense updated');
  } catch (err) {
    return next(err);
  }
};

export const remove = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await transactionService.deleteTransaction(req.user!.id, String(req.params.id));
    return sendSuccess(res, result, 'Expense deleted');
  } catch (err) {
    return next(err);
  }
};
