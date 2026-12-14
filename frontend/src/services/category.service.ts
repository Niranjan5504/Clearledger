import { apiRequest } from '@/lib/api-client';
import type { Category } from '@/types';

export const categoryService = {
  list: (includeArchived = false) =>
    apiRequest<Category[]>(`/categories?includeArchived=${includeArchived}`),

  create: (payload: { name: string; icon: string; color: string }) =>
    apiRequest<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (
    id: string,
    payload: { name?: string; icon?: string; color?: string; isArchived?: boolean }
  ) =>
    apiRequest<Category>(`/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  remove: (
    id: string,
    options?: { mode?: 'archive' | 'reassign'; targetCategoryId?: string }
  ) => {
    const params = new URLSearchParams();
    if (options?.mode) params.set('mode', options.mode);
    if (options?.targetCategoryId) params.set('targetCategoryId', options.targetCategoryId);
    const qs = params.toString();
    return apiRequest<{ action: string; reassignedCount?: number }>(
      `/categories/${id}${qs ? `?${qs}` : ''}`,
      { method: 'DELETE' }
    );
  },
};
