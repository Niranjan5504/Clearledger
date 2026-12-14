import { apiRequest } from '@/lib/api-client';
import type { PaymentMethod, Transaction } from '@/types';

export interface ExpenseListParams {
  search?: string;
  categoryId?: string;
  paymentMethod?: PaymentMethod | '';
  startDate?: string;
  endDate?: string;
  month?: string;
  sortBy?: 'date' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface ExpenseListResponse {
  items: Transaction[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  summary: {
    totalAmount: number;
    count: number;
  };
}

export interface ExpensePayload {
  amount: number;
  categoryId: string;
  description: string;
  date: string;
  time?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export const transactionService = {
  list: (params: ExpenseListParams = {}) => {
    const searchParams = new URLSearchParams();
    searchParams.set('type', 'expense');
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    return apiRequest<ExpenseListResponse>(`/transactions?${searchParams.toString()}`);
  },

  getById: (id: string) => apiRequest<Transaction>(`/transactions/${id}`),

  create: (payload: ExpensePayload) =>
    apiRequest<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Partial<ExpensePayload>) =>
    apiRequest<Transaction>(`/transactions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiRequest<{ deletedId: string }>(`/transactions/${id}`, {
      method: 'DELETE',
    }),
};
