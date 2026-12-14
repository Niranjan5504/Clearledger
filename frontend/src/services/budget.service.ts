import { apiRequest } from '@/lib/api-client';
import type { Budget, BudgetOverview } from '@/types';

export const budgetService = {
  overview: (month?: string) =>
    apiRequest<BudgetOverview>(`/budgets/overview${month ? `?month=${encodeURIComponent(month)}` : ''}`),

  save: (payload: { month: string; monthlyLimit: number }) =>
    apiRequest<Budget>('/budgets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, monthlyLimit: number) =>
    apiRequest<Budget>(`/budgets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ monthlyLimit }),
    }),

  remove: (id: string) =>
    apiRequest<{ deletedId: string }>(`/budgets/${id}`, {
      method: 'DELETE',
    }),
};
