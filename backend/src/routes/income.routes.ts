import { Router } from 'express';
import * as incomeController from '../controllers/income.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireDatabase } from '../middleware/dbCheck.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import {
  createIncomeSchema,
  listIncomeQuerySchema,
  updateIncomeSchema,
} from '../validators/income.validator';

const router = Router();

router.use(requireDatabase, requireAuth);

router.post('/', validateBody(createIncomeSchema), incomeController.create);
router.get('/', validateQuery(listIncomeQuerySchema), incomeController.list);
router.get('/:id', incomeController.getById);
router.patch('/:id', validateBody(updateIncomeSchema), incomeController.update);
router.delete('/:id', incomeController.remove);

export default router;
