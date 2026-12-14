import { z } from 'zod';

const monthRegex = /^\d{4}-\d{2}$/;
const objectIdRegex = /^[a-f\d]{24}$/i;

export const createBudgetSchema = z.object({
  month: z.string().regex(monthRegex, 'Month must be YYYY-MM'),
  monthlyLimit: z.coerce
    .number({ invalid_type_error: 'Budget amount must be a number' })
    .min(1, 'Monthly budget must be at least ₹1')
    .max(100_000_000, 'Budget amount is too large'),
  categoryId: z.string().regex(objectIdRegex).nullable().optional().default(null),
});

export const updateBudgetSchema = z.object({
  monthlyLimit: z.coerce
    .number({ invalid_type_error: 'Budget amount must be a number' })
    .min(1, 'Monthly budget must be at least ₹1')
    .max(100_000_000, 'Budget amount is too large'),
});
