import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as authController from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { requireDatabase } from '../middleware/dbCheck.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { loginSchema, registerSchema } from '../validators/auth.validator';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in a few minutes.',
    code: 'RATE_LIMITED',
  },
});

router.post('/register', authLimiter, requireDatabase, validateBody(registerSchema), authController.register);
router.post('/login', authLimiter, requireDatabase, validateBody(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.post('/refresh', authLimiter, requireDatabase, authController.refresh);
router.get('/me', requireDatabase, requireAuth, authController.me);

export default router;
