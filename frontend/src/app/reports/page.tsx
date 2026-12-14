'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { CategoryBreakdownChart } from '@/components/charts/CategoryBreakdownChart';
import { IncomeExpenseChart } from '@/components/charts/IncomeExpenseChart';
import { PaymentMethodChart } from '@/components/charts/PaymentMethodChart';
import { SpendingTrendChart } from '@/components/charts/SpendingTrendChart';
import {
  MonthlyTrendLineChart,
  WeeklyExpenseChart,
} from '@/components/charts/WeeklyExpenseChart';
import { BudgetCard } from '@/components/dashboard/BudgetCard';
import { BudgetFormDialog } from '@/components/dashboard/BudgetFormDialog';
import { DeleteConfirmDialog } from '@/components/expenses/DeleteConfirmDialog';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { budgetService } from '@/services/budget.service';
import { reportService } from '@/services/report.service';
import { exportTransactionsCsv } from '@/utils/csv';
import {
  formatMonthYear,
  getCurrentMonthIST,
  getMonthBounds,
  shiftMonthKey,
} from '@/utils/date';
import { formatCurrency } from '@/utils/format';

export default function ReportsPage() {
  const queryClient = useQueryClient();
  const [month, setMonth] = useState(() => getCurrentMonthIST());
  const initialBounds = getMonthBounds(month);
  const [startDate, setStartDate] = useState(initialBounds.startDate);
  const [endDate, setEndDate] = useState(initialBounds.endDate);

  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
  const [deleteBudgetOpen, setDeleteBudgetOpen] = useState(false);

  const handleMonthChange = (delta: number) => {
    const nextMonth = shiftMonthKey(month, delta);
    setMonth(nextMonth);
    const bounds = getMonthBounds(nextMonth);
    setStartDate(bounds.startDate);
    setEndDate(bounds.endDate);
  };

  const monthlyQuery = useQuery({
    queryKey: ['reports', 'monthly', month],
    queryFn: () => reportService.monthly(month),
  });

  const budgetQuery = useQuery({
    queryKey: ['budgets', 'overview', month],
    queryFn: () => budgetService.overview(month),
  });

  const dailyQuery = useQuery({
    queryKey: ['reports', 'daily', { startDate, endDate }],
    queryFn: () => reportService.daily({ startDate, endDate }),
  });

  const weeklyQuery = useQuery({
    queryKey: ['reports', 'weekly', { startDate, endDate }],
    queryFn: () => reportService.weekly({ startDate, endDate }),
  });

  const categoryQuery = useQuery({
    queryKey: ['reports', 'category-wise', { startDate, endDate }],
    queryFn: () => reportService.categoryWise({ startDate, endDate }),
  });

  const comparisonQuery = useQuery({
    queryKey: ['reports', 'comparison', { startDate, endDate, month }],
    queryFn: () => reportService.comparison({ startDate, endDate, month }),
  });

  const deleteBudgetMutation = useMutation({
    mutationFn: (id: string) => budgetService.remove(id),
    onSuccess: () => {
      toast.success('Monthly budget deleted');
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteBudgetOpen(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not delete budget');
    },
  });

  const handleExportCsv = () => {
    const rows = comparisonQuery.data?.exportRows || [];
    if (rows.length === 0) {
      toast.error('No transactions in the selected date range to export');
      return;
    }
    exportTransactionsCsv(rows, `clearledger-${startDate}-to-${endDate}.csv`);
    toast.success(`Exported ${rows.length} records to CSV`);
  };

  const monthlySummary = monthlyQuery.data?.summary;

  return (
    <AppShell title="Reports & Budget">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Monthly Summary, Budget & Reports
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Inspect monthly totals, manage budgets, and export verified records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => handleMonthChange(-1)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="min-w-[128px] px-2 text-center text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                {formatMonthYear(month)}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => handleMonthChange(1)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Section 8: Monthly Expense Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Monthly Financial Summary · {formatMonthYear(month)}</CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyQuery.isLoading || !monthlySummary ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Monthly Income</p>
                  <p className="mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {formatCurrency(monthlySummary.totalIncome)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Monthly Expenses</p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatCurrency(monthlySummary.totalExpenses)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Remaining Balance</p>
                  <p
                    className={`mt-1 text-lg font-bold tabular-nums ${
                      monthlySummary.remainingBalance >= 0
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {formatCurrency(monthlySummary.remainingBalance)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total Savings</p>
                  <p className="mt-1 text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {formatCurrency(monthlySummary.totalSavings)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Avg Daily Spend</p>
                  <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatCurrency(monthlySummary.averageDailySpending)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total Transactions</p>
                  <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {monthlySummary.totalTransactions}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Highest Spending Category
                  </p>
                  <p className="mt-1 truncate text-base font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                    {monthlySummary.highestSpendingCategory
                      ? `${monthlySummary.highestSpendingCategory.name} (${formatCurrency(monthlySummary.highestSpendingCategory.amount)})`
                      : 'No expenses recorded'}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Section 9: Budget Management */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-6">
            {budgetQuery.data ? (
              <BudgetCard
                overview={budgetQuery.data}
                onEditBudget={() => setBudgetDialogOpen(true)}
                onDeleteBudget={
                  budgetQuery.data.budget ? () => setDeleteBudgetOpen(true) : undefined
                }
              />
            ) : (
              <Skeleton className="h-56" />
            )}
          </div>

          <Card className="lg:col-span-6">
            <CardHeader className="pb-3">
              <CardTitle>Category Spending ({formatMonthYear(month)})</CardTitle>
            </CardHeader>
            <CardContent>
              {budgetQuery.data?.categorySpending.length ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {budgetQuery.data.categorySpending.slice(0, 6).map((cat) => (
                    <div key={cat.categoryId || cat.name} className="flex items-center justify-between py-2.5">
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                        {cat.name}
                      </span>
                      <span className="shrink-0 tabular-nums text-slate-700 dark:text-slate-300">
                        {formatCurrency(cat.amount)} · {cat.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No expenses recorded for {formatMonthYear(month)}.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Section 10: Date Range Filter & Analytics Charts */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <CardTitle>Analytics & Reports</CardTitle>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Filter daily, weekly, category, and payment reports by date range
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <div>
                  <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400 sm:hidden">
                    From
                  </label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    aria-label="Start date"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-500 dark:text-slate-400 sm:hidden">
                    To
                  </label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    aria-label="End date"
                  />
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="daily">
              <TabsList className="w-full overflow-x-auto justify-start">
                <TabsTrigger value="daily">Daily</TabsTrigger>
                <TabsTrigger value="weekly">Weekly</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="categories">Categories</TabsTrigger>
                <TabsTrigger value="methods">Payment Methods</TabsTrigger>
                <TabsTrigger value="comparison">Income vs Expense</TabsTrigger>
              </TabsList>

              <TabsContent value="daily">
                <SpendingTrendChart data={dailyQuery.data?.items || []} height={280} />
              </TabsContent>

              <TabsContent value="weekly">
                <WeeklyExpenseChart data={weeklyQuery.data?.items || []} />
              </TabsContent>

              <TabsContent value="monthly">
                <MonthlyTrendLineChart data={monthlyQuery.data?.series || []} />
              </TabsContent>

              <TabsContent value="categories">
                <CategoryBreakdownChart data={categoryQuery.data?.items || []} />
              </TabsContent>

              <TabsContent value="methods">
                <PaymentMethodChart data={comparisonQuery.data?.paymentMethods || []} />
              </TabsContent>

              <TabsContent value="comparison" className="space-y-4">
                {comparisonQuery.data && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 p-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Range Income</p>
                      <p className="mt-0.5 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {formatCurrency(comparisonQuery.data.incomeVsExpense.income)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Range Expenses</p>
                      <p className="mt-0.5 font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {formatCurrency(comparisonQuery.data.incomeVsExpense.expenses)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Net Balance</p>
                      <p className="mt-0.5 font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                        {formatCurrency(comparisonQuery.data.incomeVsExpense.netBalance)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Net Savings</p>
                      <p className="mt-0.5 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {formatCurrency(comparisonQuery.data.incomeVsExpense.savings)}
                      </p>
                    </div>
                  </div>
                )}
                <IncomeExpenseChart data={monthlyQuery.data?.series || []} height={270} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <BudgetFormDialog
        open={budgetDialogOpen}
        onOpenChange={setBudgetDialogOpen}
        month={month}
        currentLimit={budgetQuery.data?.totalBudget}
      />

      <DeleteConfirmDialog
        open={deleteBudgetOpen}
        onOpenChange={setDeleteBudgetOpen}
        title="Delete monthly budget?"
        description={`Remove the monthly budget limit for ${formatMonthYear(month)}?`}
        onConfirm={() =>
          budgetQuery.data?.budget && deleteBudgetMutation.mutate(budgetQuery.data.budget._id)
        }
        isLoading={deleteBudgetMutation.isPending}
      />
    </AppShell>
  );
}
