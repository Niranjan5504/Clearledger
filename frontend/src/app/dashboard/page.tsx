'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Plus, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { CategoryBreakdownChart } from '@/components/charts/CategoryBreakdownChart';
import { IncomeExpenseChart } from '@/components/charts/IncomeExpenseChart';
import { SpendingTrendChart } from '@/components/charts/SpendingTrendChart';
import { BudgetCard } from '@/components/dashboard/BudgetCard';
import { BudgetFormDialog } from '@/components/dashboard/BudgetFormDialog';
import { KpiGrid } from '@/components/dashboard/KpiGrid';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { DeleteConfirmDialog } from '@/components/expenses/DeleteConfirmDialog';
import { ExpenseDetailDialog } from '@/components/expenses/ExpenseDetailDialog';
import { ExpenseFormDialog } from '@/components/expenses/ExpenseFormDialog';
import { IncomeFormDialog } from '@/components/income/IncomeFormDialog';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { budgetService } from '@/services/budget.service';
import { dashboardService } from '@/services/dashboard.service';
import { transactionService } from '@/services/transaction.service';
import type { Transaction } from '@/types';
import { formatMonthYear, getCurrentMonthIST, shiftMonthKey } from '@/utils/date';
import { formatCurrency } from '@/utils/format';
import { CategoryIcon } from '@/utils/icons';

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { settings } = useAuth();
  const [month, setMonth] = useState(() => getCurrentMonthIST());
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [incomeDialogOpen, setIncomeDialogOpen] = useState(false);
  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
  const [deleteBudgetOpen, setDeleteBudgetOpen] = useState(false);

  const [selectedExpense, setSelectedExpense] = useState<Transaction | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Transaction | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Transaction | null>(null);

  const summaryQuery = useQuery({
    queryKey: ['dashboard', 'summary', month],
    queryFn: () => dashboardService.getSummary(month),
  });

  const chartsQuery = useQuery({
    queryKey: ['dashboard', 'charts', month],
    queryFn: () => dashboardService.getSpendingChart(month),
  });

  const recentQuery = useQuery({
    queryKey: ['dashboard', 'recent'],
    queryFn: () => dashboardService.getRecentTransactions(8, 'all'),
  });

  const insightsQuery = useQuery({
    queryKey: ['dashboard', 'insights', month],
    queryFn: () => dashboardService.getInsights(month),
  });

  const budgetQuery = useQuery({
    queryKey: ['budgets', 'overview', month],
    queryFn: () => budgetService.overview(month),
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: (id: string) => transactionService.remove(id),
    onSuccess: () => {
      toast.success('Expense deleted');
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setDeletingExpense(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not delete expense');
    },
  });

  const deleteBudgetMutation = useMutation({
    mutationFn: (id: string) => budgetService.remove(id),
    onSuccess: () => {
      toast.success('Monthly budget removed');
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteBudgetOpen(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not remove budget');
    },
  });

  const isLoading = summaryQuery.isLoading || chartsQuery.isLoading;

  return (
    <AppShell title="Dashboard">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Financial Overview
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Your real-time earnings, expenses, and savings in ₹
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setMonth((m) => shiftMonthKey(m, -1))}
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
                onClick={() => setMonth((m) => shiftMonthKey(m, 1))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <Button variant="outline" size="sm" onClick={() => setIncomeDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Add Income</span>
            </Button>
            <Button size="sm" onClick={() => setExpenseDialogOpen(true)} className="hidden sm:inline-flex">
              <Plus className="h-4 w-4" />
              <span>Add Expense</span>
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-28" />
              ))}
            </div>
            <Skeleton className="h-64" />
          </div>
        ) : summaryQuery.data ? (
          <>
            <KpiGrid summary={summaryQuery.data} />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                {budgetQuery.data ? (
                  <BudgetCard
                    overview={budgetQuery.data}
                    onEditBudget={() => setBudgetDialogOpen(true)}
                    onDeleteBudget={
                      budgetQuery.data.budget
                        ? () => setDeleteBudgetOpen(true)
                        : undefined
                    }
                  />
                ) : (
                  <Skeleton className="h-48" />
                )}
              </div>

              <Card className="lg:col-span-5">
                <CardHeader className="pb-3">
                  <CardTitle>Spending Highlights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 p-3.5 border border-blue-100 dark:border-blue-900/50">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Highest Spending Category
                    </p>
                    {summaryQuery.data.highestSpendingCategory ? (
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CategoryIcon
                            name={summaryQuery.data.highestSpendingCategory.icon}
                            className="h-4 w-4 shrink-0 text-blue-600"
                          />
                          <span className="truncate font-semibold text-slate-900 dark:text-slate-100">
                            {summaryQuery.data.highestSpendingCategory.name}
                          </span>
                        </div>
                        <span className="shrink-0 font-bold text-blue-700 dark:text-blue-400 tabular-nums">
                          {formatCurrency(summaryQuery.data.highestSpendingCategory.amount)} (
                          {summaryQuery.data.highestSpendingCategory.percentage}%)
                        </span>
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        No expenses in {formatMonthYear(month)}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Savings Rate</p>
                      <p className="mt-1 flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {insightsQuery.data?.savingsRate ?? 0}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Top Method</p>
                      <p className="mt-1 truncate font-semibold text-slate-900 dark:text-slate-100">
                        {insightsQuery.data?.topPaymentMethod?.method || '—'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Daily Expense Trend</CardTitle>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Day-by-day spending for {formatMonthYear(month)}
                  </p>
                </CardHeader>
                <CardContent>
                  <SpendingTrendChart data={chartsQuery.data?.dailyTrend || []} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Income vs Expenses</CardTitle>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    6-month comparison ending {formatMonthYear(month)}
                  </p>
                </CardHeader>
                <CardContent>
                  <IncomeExpenseChart data={chartsQuery.data?.monthlyComparison || []} />
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-6">
                <CardHeader className="pb-2">
                  <CardTitle>Category Breakdown</CardTitle>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Where your money went in {formatMonthYear(month)}
                  </p>
                </CardHeader>
                <CardContent>
                  <CategoryBreakdownChart data={chartsQuery.data?.categoryBreakdown || []} />
                </CardContent>
              </Card>

              <div className="lg:col-span-6">
                <RecentTransactions
                  transactions={recentQuery.data || []}
                  onSelectExpense={(tx) => {
                    setSelectedExpense(tx);
                    setDetailOpen(true);
                  }}
                />
              </div>
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-sm text-slate-500">
              Unable to load dashboard summary. Verify your MongoDB connection.
            </CardContent>
          </Card>
        )}
      </div>

      <ExpenseFormDialog
        open={expenseDialogOpen || Boolean(editingExpense)}
        onOpenChange={(open) => {
          if (!open) {
            setExpenseDialogOpen(false);
            setEditingExpense(null);
          }
        }}
        expense={editingExpense}
        defaultPaymentMethod={settings?.defaultPaymentMethod}
      />

      <ExpenseDetailDialog
        expense={selectedExpense}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onEdit={(exp) => setEditingExpense(exp)}
        onDelete={(exp) => setDeletingExpense(exp)}
      />

      <DeleteConfirmDialog
        open={Boolean(deletingExpense)}
        onOpenChange={(open) => !open && setDeletingExpense(null)}
        title="Delete this expense?"
        description={
          deletingExpense
            ? `Remove "${deletingExpense.description}" (${formatCurrency(deletingExpense.amount)})? This action cannot be undone.`
            : ''
        }
        onConfirm={() => deletingExpense && deleteExpenseMutation.mutate(deletingExpense._id)}
        isLoading={deleteExpenseMutation.isPending}
      />

      <IncomeFormDialog open={incomeDialogOpen} onOpenChange={setIncomeDialogOpen} />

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
        description={`Remove the budget limit for ${formatMonthYear(month)}? Your recorded expenses will not be affected.`}
        onConfirm={() =>
          budgetQuery.data?.budget && deleteBudgetMutation.mutate(budgetQuery.data.budget._id)
        }
        isLoading={deleteBudgetMutation.isPending}
      />
    </AppShell>
  );
}
