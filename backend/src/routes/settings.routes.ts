import { Router } from 'express';
import * as settingsController from '../controllers/settings.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireDatabase } from '../middleware/dbCheck.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { updateSettingsSchema } from '../validators/settings.validator';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/', settingsController.get);
router.patch('/', validateBody(updateSettingsSchema), settingsController.update);

export default router;
