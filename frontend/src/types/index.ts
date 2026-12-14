export type PaymentMethod = 'Cash' | 'UPI' | 'Debit Card' | 'Credit Card' | 'Bank Transfer';

export type IncomeType =
  | 'Monthly Salary'
  | 'Additional Income'
  | 'Freelance Income'
  | 'Other Income';

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Cash',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
];

export const INCOME_TYPES: IncomeType[] = [
  'Monthly Salary',
  'Additional Income',
  'Freelance Income',
  'Other Income',
];

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface UserSettings {
  _id: string;
  userId: string;
  currencySymbol: string;
  timezone: string;
  theme: 'light' | 'dark';
  defaultPaymentMethod: PaymentMethod;
  monthlySavingsGoal: number;
}

export interface Category {
  _id: string;
  id: string;
  userId: string;
  name: string;
  icon: string;
  color: string;
  isDefault: boolean;
  isArchived: boolean;
  transactionCount?: number;
  totalSpent?: number;
}

export interface TransactionCategoryRef {
  _id: string;
  name: string;
  icon: string;
  color: string;
  isArchived?: boolean;
}

export interface Transaction {
  _id: string;
  userId: string;
  type: 'expense' | 'income';
  amount: number;
  categoryId?: TransactionCategoryRef | string;
  incomeType?: IncomeType;
  description: string;
  date: string;
  time: string;
  monthKey: string;
  occurredAt: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  month: string;
  today: string;
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  totalSavings: number;
  monthlyIncome: number;
  monthlySpending: number;
  monthlyRemainingBalance: number;
  monthlySavings: number;
  dailySpending: number;
  averageDailySpending: number;
  monthlyTransactionCount: number;
  highestSpendingCategory: {
    categoryId: string;
    name: string;
    icon: string;
    color: string;
    amount: number;
    percentage: number;
  } | null;
}

export interface SpendingChartData {
  month: string;
  dailyTrend: Array<{
    date: string;
    day: number;
    amount: number;
    count: number;
  }>;
  monthlyComparison: Array<{
    month: string;
    label: string;
    income: number;
    expenses: number;
    savings: number;
  }>;
  categoryBreakdown: Array<{
    categoryId: string;
    name: string;
    icon: string;
    color: string;
    amount: number;
    count: number;
    percentage: number;
  }>;
}

export interface DashboardInsights {
  month: string;
  savingsRate: number;
  topPaymentMethod: {
    method: string;
    amount: number;
    count: number;
  } | null;
  budgetConfigured: boolean;
  monthlyBudgetLimit: number;
}

export interface Budget {
  _id: string;
  userId: string;
  month: string;
  monthlyLimit: number;
  categoryId: string | null;
}

export interface BudgetOverview {
  month: string;
  budget: Budget | null;
  totalBudget: number;
  totalSpent: number;
  remainingBudget: number;
  utilizationPercentage: number;
  alertLevel: 'none' | 'warning' | 'exceeded';
  daysRemainingInMonth: number;
  dailySafeSpending: number;
  categorySpending: Array<{
    categoryId: string;
    name: string;
    icon: string;
    color: string;
    amount: number;
    count: number;
    percentage: number;
  }>;
}

export interface ApiHealth {
  status: string;
  dbConfigured: boolean;
  dbConnected: boolean;
  dbError: string | null;
  timezone: string;
}

export interface ReportExportRow {
  date: string;
  time: string;
  type: 'expense' | 'income';
  categoryOrSource: string;
  description: string;
  paymentMethod: string;
  amount: number;
  notes: string;
}
