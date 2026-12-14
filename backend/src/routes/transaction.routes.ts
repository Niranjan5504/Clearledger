import { Router } from 'express';
import * as transactionController from '../controllers/transaction.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireDatabase } from '../middleware/dbCheck.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import {
  createTransactionSchema,
  listTransactionQuerySchema,
  updateTransactionSchema,
} from '../validators/transaction.validator';

const router = Router();

router.use(requireDatabase, requireAuth);

router.post('/', validateBody(createTransactionSchema), transactionController.create);
router.get('/', validateQuery(listTransactionQuerySchema), transactionController.list);
router.get('/:id', transactionController.getById);
router.patch('/:id', validateBody(updateTransactionSchema), transactionController.update);
router.delete('/:id', transactionController.remove);

export default router;
