import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireDatabase } from '../middleware/dbCheck.middleware';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/summary', dashboardController.getSummary);
router.get('/recent-transactions', dashboardController.getRecentTransactions);
router.get('/spending-chart', dashboardController.getSpendingChart);
router.get('/insights', dashboardController.getInsights);

export default router;
