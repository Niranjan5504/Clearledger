import { apiRequest } from '@/lib/api-client';
import type { ReportExportRow } from '@/types';

export interface DailyReportResponse {
  startDate: string;
  endDate: string;
  items: Array<{ date: string; amount: number; count: number }>;
}

export interface WeeklyReportResponse {
  startDate: string;
  endDate: string;
  items: Array<{
    weekLabel: string;
    year: number;
    week: number;
    startDate: string;
    endDate: string;
    amount: number;
    count: number;
  }>;
}

export interface MonthlyReportResponse {
  month: string;
  label: string;
  summary: {
    totalIncome: number;
    totalExpenses: number;
    remainingBalance: number;
    totalSavings: number;
    totalTransactions: number;
    averageDailySpending: number;
    highestSpendingCategory: {
      categoryId: string;
      name: string;
      icon: string;
      amount: number;
    } | null;
  };
  series: Array<{
    month: string;
    label: string;
    income: number;
    expenses: number;
    savings: number;
  }>;
}

export interface CategoryReportResponse {
  startDate: string;
  endDate: string;
  totalAmount: number;
  items: Array<{
    categoryId: string;
    name: string;
    icon: string;
    color: string;
    amount: number;
    count: number;
    percentage: number;
  }>;
}

export interface ComparisonReportResponse {
  month: string;
  startDate: string;
  endDate: string;
  incomeVsExpense: {
    income: number;
    expenses: number;
    netBalance: number;
    savings: number;
  };
  paymentMethods: Array<{
    method: string;
    amount: number;
    count: number;
    percentage: number;
  }>;
  exportRows: ReportExportRow[];
}

const buildRangeQuery = (params: { startDate?: string; endDate?: string; month?: string }) => {
  const sp = new URLSearchParams();
  if (params.startDate) sp.set('startDate', params.startDate);
  if (params.endDate) sp.set('endDate', params.endDate);
  if (params.month) sp.set('month', params.month);
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
};

export const reportService = {
  daily: (params: { startDate?: string; endDate?: string; month?: string }) =>
    apiRequest<DailyReportResponse>(`/reports/daily${buildRangeQuery(params)}`),

  weekly: (params: { startDate?: string; endDate?: string; month?: string }) =>
    apiRequest<WeeklyReportResponse>(`/reports/weekly${buildRangeQuery(params)}`),

  monthly: (month?: string) =>
    apiRequest<MonthlyReportResponse>(
      `/reports/monthly${month ? `?month=${encodeURIComponent(month)}` : ''}`
    ),

  categoryWise: (params: { startDate?: string; endDate?: string; month?: string }) =>
    apiRequest<CategoryReportResponse>(`/reports/category-wise${buildRangeQuery(params)}`),

  comparison: (params: { startDate?: string; endDate?: string; month?: string }) =>
    apiRequest<ComparisonReportResponse>(`/reports/comparison${buildRangeQuery(params)}`),
};
