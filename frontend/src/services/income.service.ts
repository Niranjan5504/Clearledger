import { apiRequest } from '@/lib/api-client';
import type { IncomeType, PaymentMethod, Transaction } from '@/types';

export interface IncomeListParams {
  month?: string;
  incomeType?: IncomeType | '';
  search?: string;
  sortBy?: 'date' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface IncomeListResponse {
  items: Transaction[];
  summary: {
    filteredTotal: number;
    filteredCount: number;
    monthlyTotal: number;
    allTimeTotal: number;
    month: string;
  };
}

export interface IncomePayload {
  amount: number;
  incomeType: IncomeType;
  description: string;
  date: string;
  time?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

export const incomeService = {
  list: (params: IncomeListParams = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return apiRequest<IncomeListResponse>(`/income${qs ? `?${qs}` : ''}`);
  },

  create: (payload: IncomePayload) =>
    apiRequest<Transaction>('/income', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: Partial<IncomePayload>) =>
    apiRequest<Transaction>(`/income/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiRequest<{ deletedId: string }>(`/income/${id}`, {
      method: 'DELETE',
    }),
};
