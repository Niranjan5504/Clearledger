import { z } from 'zod';
import { PAYMENT_METHODS } from '../models/Transaction';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^\d{2}:\d{2}$/;
const objectIdRegex = /^[a-f\d]{24}$/i;

export const createTransactionSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than zero')
    .max(100_000_000, 'Amount is too large'),
  categoryId: z
    .string({ required_error: 'Category is required' })
    .regex(objectIdRegex, 'Invalid category ID'),
  description: z
    .string({ required_error: 'Description is required' })
    .trim()
    .min(1, 'Description is required')
    .max(160, 'Description cannot exceed 160 characters'),
  date: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD'),
  time: z.string().regex(timeRegex, 'Time must be HH:mm').optional(),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    errorMap: () => ({ message: 'Select a valid payment method' }),
  }),
  notes: z.string().trim().max(500, 'Notes cannot exceed 500 characters').optional().default(''),
});

export const updateTransactionSchema = createTransactionSchema.partial();

export const listTransactionQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  categoryId: z.string().regex(objectIdRegex).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS).optional(),
  startDate: z.string().regex(dateRegex).optional(),
  endDate: z.string().regex(dateRegex).optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  type: z.enum(['expense', 'income', 'all']).optional().default('expense'),
  sortBy: z.enum(['date', 'amount', 'createdAt']).optional().default('date'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(200).optional().default(50),
});
