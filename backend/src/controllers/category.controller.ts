import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as categoryService from '../services/category.service';
import { sendSuccess } from '../utils/apiResponse';

export const list = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const includeArchived = req.query.includeArchived === 'true';
    const items = await categoryService.listCategories(req.user!.id, includeArchived);
    return sendSuccess(res, items, 'Categories retrieved');
  } catch (err) {
    return next(err);
  }
};

export const create = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await categoryService.createCategory(req.user!.id, req.body);
    return sendSuccess(res, item, 'Category created', 201);
  } catch (err) {
    return next(err);
  }
};

export const update = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const item = await categoryService.updateCategory(
      req.user!.id,
      String(req.params.id),
      req.body
    );
    return sendSuccess(res, item, 'Category updated');
  } catch (err) {
    return next(err);
  }
};

export const remove = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const query = (res.locals.query || {}) as {
      mode?: 'archive' | 'reassign';
      targetCategoryId?: string;
    };
    const result = await categoryService.deleteCategory(
      req.user!.id,
      String(req.params.id),
      query
    );
    return sendSuccess(res, result, 'Category processed');
  } catch (err) {
    return next(err);
  }
};
