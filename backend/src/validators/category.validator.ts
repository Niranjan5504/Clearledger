import { z } from 'zod';

const objectIdRegex = /^[a-f\d]{24}$/i;

export const createCategorySchema = z.object({
  name: z
    .string({ required_error: 'Category name is required' })
    .trim()
    .min(1, 'Category name is required')
    .max(50, 'Category name cannot exceed 50 characters'),
  icon: z.string().trim().min(1).max(40).optional().default('Package'),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code')
    .optional()
    .default('#2563EB'),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(1).max(50).optional(),
  icon: z.string().trim().min(1).max(40).optional(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code')
    .optional(),
  isArchived: z.boolean().optional(),
});

export const deleteCategoryQuerySchema = z.object({
  mode: z.enum(['archive', 'reassign']).optional(),
  targetCategoryId: z.string().regex(objectIdRegex, 'Invalid target category ID').optional(),
});
