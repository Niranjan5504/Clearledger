import { z } from 'zod';
import { PAYMENT_METHODS } from '../models/Transaction';

export const updateSettingsSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  theme: z.enum(['light', 'dark']).optional(),
  defaultPaymentMethod: z.enum(PAYMENT_METHODS).optional(),
  monthlySavingsGoal: z.coerce.number().min(0).max(100_000_000).optional(),
  currencySymbol: z.string().trim().min(1).max(5).optional(),
});
