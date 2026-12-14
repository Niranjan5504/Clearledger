import { Router } from 'express';
import { getDatabaseStatus } from '../config/database';
import { sendSuccess } from '../utils/apiResponse';
import authRoutes from './auth.routes';
import budgetRoutes from './budget.routes';
import categoryRoutes from './category.routes';
import dashboardRoutes from './dashboard.routes';
import incomeRoutes from './income.routes';
import reportRoutes from './report.routes';
import settingsRoutes from './settings.routes';
import transactionRoutes from './transaction.routes';

const router = Router();

router.get('/health', (_req, res) => {
  const db = getDatabaseStatus();
  return sendSuccess(
    res,
    {
      status: 'ok',
      dbConfigured: db.configured,
      dbConnected: db.connected,
      dbError: db.error,
      timezone: 'Asia/Kolkata',
    },
    'API health check'
  );
});

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/transactions', transactionRoutes);
router.use('/income', incomeRoutes);
router.use('/categories', categoryRoutes);
router.use('/budgets', budgetRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingsRoutes);

export default router;
