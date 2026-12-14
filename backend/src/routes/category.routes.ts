import { Router } from 'express';
import * as categoryController from '../controllers/category.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireDatabase } from '../middleware/dbCheck.middleware';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import {
  createCategorySchema,
  deleteCategoryQuerySchema,
  updateCategorySchema,
} from '../validators/category.validator';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/', categoryController.list);
router.post('/', validateBody(createCategorySchema), categoryController.create);
router.patch('/:id', validateBody(updateCategorySchema), categoryController.update);
router.delete('/:id', validateQuery(deleteCategoryQuerySchema), categoryController.remove);

export default router;
