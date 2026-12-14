import { apiRequest } from '@/lib/api-client';
import type {
  DashboardInsights,
  DashboardSummary,
  SpendingChartData,
  Transaction,
} from '@/types';

export const dashboardService = {
  getSummary: (month?: string) =>
    apiRequest<DashboardSummary>(`/dashboard/summary${month ? `?month=${encodeURIComponent(month)}` : ''}`),

  getRecentTransactions: (limit = 8, type: 'all' | 'expense' | 'income' = 'all') =>
    apiRequest<Transaction[]>(`/dashboard/recent-transactions?limit=${limit}&type=${type}`),

  getSpendingChart: (month?: string) =>
    apiRequest<SpendingChartData>(
      `/dashboard/spending-chart${month ? `?month=${encodeURIComponent(month)}` : ''}`
    ),

  getInsights: (month?: string) =>
    apiRequest<DashboardInsights>(
      `/dashboard/insights${month ? `?month=${encodeURIComponent(month)}` : ''}`
    ),
};
