import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as settingsService from '../services/settings.service';
import { sendSuccess } from '../utils/apiResponse';

export const get = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = await settingsService.getUserSettings(req.user!.id);
    return sendSuccess(res, data, 'Settings retrieved');
  } catch (err) {
    return next(err);
  }
};

export const update = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = await settingsService.updateUserSettings(req.user!.id, req.body);
    return sendSuccess(res, data, 'Settings updated');
  } catch (err) {
    return next(err);
  }
};
