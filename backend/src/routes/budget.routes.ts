import { Router } from 'express';
import * as budgetController from '../controllers/budget.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireDatabase } from '../middleware/dbCheck.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createBudgetSchema, updateBudgetSchema } from '../validators/budget.validator';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/overview', budgetController.overview);
router.post('/', validateBody(createBudgetSchema), budgetController.create);
router.get('/', budgetController.list);
router.patch('/:id', validateBody(updateBudgetSchema), budgetController.update);
router.delete('/:id', budgetController.remove);

export default router;
