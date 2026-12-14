import { z } from 'zod';
import { INCOME_TYPES, PAYMENT_METHODS } from '../models/Transaction';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^\d{2}:\d{2}$/;

export const createIncomeSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than zero')
    .max(100_000_000, 'Amount is too large'),
  incomeType: z.enum(INCOME_TYPES, {
    errorMap: () => ({ message: 'Select a valid income type' }),
  }),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(1, 'Description is required')
    .max(160, 'Description cannot exceed 160 characters'),
  date: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD'),
  time: z.string().regex(timeRegex, 'Time must be HH:mm').optional(),
  paymentMethod: z.enum(PAYMENT_METHODS).optional().default('Bank Transfer'),
  notes: z.string().trim().max(500, 'Notes cannot exceed 500 characters').optional().default(''),
});

export const updateIncomeSchema = createIncomeSchema.partial();

export const listIncomeQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  incomeType: z.enum(INCOME_TYPES).optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(['date', 'amount', 'createdAt']).optional().default('date'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});
