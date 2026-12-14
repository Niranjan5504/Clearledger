import { Router } from 'express';
import * as reportController from '../controllers/report.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireDatabase } from '../middleware/dbCheck.middleware';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/daily', reportController.daily);
router.get('/weekly', reportController.weekly);
router.get('/monthly', reportController.monthly);
router.get('/category-wise', reportController.categoryWise);
router.get('/comparison', reportController.comparison);

export default router;
