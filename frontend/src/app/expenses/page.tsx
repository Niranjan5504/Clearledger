'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DeleteConfirmDialog } from '@/components/expenses/DeleteConfirmDialog';
import { ExpenseDetailDialog } from '@/components/expenses/ExpenseDetailDialog';
import { ExpenseFormDialog } from '@/components/expenses/ExpenseFormDialog';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { categoryService } from '@/services/category.service';
import { transactionService } from '@/services/transaction.service';
import {
  PAYMENT_METHODS,
  type PaymentMethod,
  type Transaction,
  type TransactionCategoryRef,
} from '@/types';
import { formatDisplayDate, formatDisplayTime, getCurrentMonthIST } from '@/utils/date';
import { formatCurrency } from '@/utils/format';
import { CategoryIcon } from '@/utils/icons';

export default function ExpensesPage() {
  const queryClient = useQueryClient();
  const { settings } = useAuth();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [categoryId, setCategoryId] = useState<string>('all');
  const [paymentMethod, setPaymentMethod] = useState<string>('all');
  const [month, setMonth] = useState<string>(getCurrentMonthIST());
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortOption, setSortOption] = useState('date_desc');

  const [addOpen, setAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Transaction | null>(null);
  const [viewingExpense, setViewingExpense] = useState<Transaction | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Transaction | null>(null);

  const [sortBy, sortOrder] = sortOption.split('_') as ['date' | 'amount', 'asc' | 'desc'];

  const categoriesQuery = useQuery({
    queryKey: ['categories', true],
    queryFn: () => categoryService.list(true),
  });

  const expensesQuery = useQuery({
    queryKey: [
      'transactions',
      {
        search: debouncedSearch,
        categoryId,
        paymentMethod,
        month: startDate || endDate ? '' : month,
        startDate,
        endDate,
        sortBy,
        sortOrder,
      },
    ],
    queryFn: () =>
      transactionService.list({
        search: debouncedSearch || undefined,
        categoryId: categoryId === 'all' ? undefined : categoryId,
        paymentMethod:
          paymentMethod === 'all' ? undefined : (paymentMethod as PaymentMethod),
        month: startDate || endDate ? undefined : month || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        sortBy,
        sortOrder,
        limit: 100,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => transactionService.remove(id),
    onSuccess: () => {
      toast.success('Expense deleted');
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setDeletingExpense(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not delete expense');
    },
  });

  const clearFilters = () => {
    setSearch('');
    setCategoryId('all');
    setPaymentMethod('all');
    setMonth('');
    setStartDate('');
    setEndDate('');
    setSortOption('date_desc');
  };

  const hasActiveFilters =
    Boolean(search) ||
    categoryId !== 'all' ||
    paymentMethod !== 'all' ||
    Boolean(startDate) ||
    Boolean(endDate) ||
    month !== getCurrentMonthIST();

  const items = expensesQuery.data?.items || [];
  const summary = expensesQuery.data?.summary || { totalAmount: 0, count: 0 };

  return (
    <AppShell title="Expenses">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Expenses
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Search, filter, edit, and manage every rupee spent
            </p>
          </div>
          <Button onClick={() => setAddOpen(true)} className="hidden sm:inline-flex">
            <Plus className="h-4 w-4" />
            Add Expense
          </Button>
        </div>

        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-4">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search description or notes..."
                  className="pl-10"
                />
              </div>

              <div className="md:col-span-3">
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {(categoriesQuery.data || []).map((cat) => (
                      <SelectItem key={cat._id} value={cat._id}>
                        {cat.name} {cat.isArchived ? '(Archived)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-3">
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Methods" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payment Methods</SelectItem>
                    {PAYMENT_METHODS.map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2">
                <Select value={sortOption} onValueChange={setSortOption}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date_desc">Newest First</SelectItem>
                    <SelectItem value="date_asc">Oldest First</SelectItem>
                    <SelectItem value="amount_desc">Highest Amount</SelectItem>
                    <SelectItem value="amount_asc">Lowest Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 items-end">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Month
                </label>
                <Input
                  type="month"
                  value={month}
                  onChange={(e) => {
                    setMonth(e.target.value);
                    setStartDate('');
                    setEndDate('');
                  }}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  From Date
                </label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  To Date
                </label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-end">
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="h-3.5 w-3.5" />
                    Reset Filters
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between rounded-2xl border border-blue-100 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 text-sm">
          <span className="text-slate-600 dark:text-slate-300">
            Showing <strong className="tabular-nums">{summary.count}</strong>{' '}
            {summary.count === 1 ? 'expense' : 'expenses'}
          </span>
          <span className="font-bold text-blue-700 dark:text-blue-400 tabular-nums">
            Total: {formatCurrency(summary.totalAmount)}
          </span>
        </div>

        {expensesQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="font-medium text-slate-800 dark:text-slate-200">
                No expenses match these filters
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Add a new expense or clear filters to view your history.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <Button onClick={() => setAddOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Record Expense
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
              {items.map((tx) => {
                const cat =
                  typeof tx.categoryId === 'object' && tx.categoryId !== null
                    ? (tx.categoryId as TransactionCategoryRef)
                    : null;
                return (
                  <div
                    key={tx._id}
                    onClick={() => setViewingExpense(tx)}
                    className="flex items-center justify-between gap-3 p-4 active:bg-blue-50/60 dark:active:bg-slate-800/60 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 dark:border-slate-800 bg-blue-50/80 dark:bg-slate-800 text-blue-600 dark:text-blue-400">
                        <CategoryIcon name={cat?.icon} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {tx.description}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {cat?.name || 'Uncategorized'} · {tx.paymentMethod} ·{' '}
                          {formatDisplayDate(tx.date)} {formatDisplayTime(tx.time)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {formatCurrency(tx.amount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Description</th>
                    <th className="px-4 py-3.5 font-medium">Category</th>
                    <th className="px-4 py-3.5 font-medium">Method</th>
                    <th className="px-4 py-3.5 font-medium">Date & Time</th>
                    <th className="px-4 py-3.5 font-medium text-right">Amount</th>
                    <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((tx) => {
                    const cat =
                      typeof tx.categoryId === 'object' && tx.categoryId !== null
                        ? (tx.categoryId as TransactionCategoryRef)
                        : null;
                    return (
                      <tr
                        key={tx._id}
                        className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {tx.description}
                          </p>
                          {tx.notes && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">
                              {tx.notes}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                            <CategoryIcon name={cat?.icon} className="h-4 w-4 text-blue-600" />
                            <span>{cat?.name || 'Uncategorized'}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                          {tx.paymentMethod}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {formatDisplayDate(tx.date)} · {formatDisplayTime(tx.time)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                          {formatCurrency(tx.amount)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="View expense details"
                              onClick={() => setViewingExpense(tx)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Edit expense"
                              onClick={() => setEditingExpense(tx)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              aria-label="Delete expense"
                              onClick={() => setDeletingExpense(tx)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>

      <ExpenseFormDialog
        open={addOpen || Boolean(editingExpense)}
        onOpenChange={(open) => {
          if (!open) {
            setAddOpen(false);
            setEditingExpense(null);
          }
        }}
        expense={editingExpense}
        defaultPaymentMethod={settings?.defaultPaymentMethod}
      />

      <ExpenseDetailDialog
        expense={viewingExpense}
        open={Boolean(viewingExpense)}
        onOpenChange={(open) => !open && setViewingExpense(null)}
        onEdit={(exp) => setEditingExpense(exp)}
        onDelete={(exp) => setDeletingExpense(exp)}
      />

      <DeleteConfirmDialog
        open={Boolean(deletingExpense)}
        onOpenChange={(open) => !open && setDeletingExpense(null)}
        title="Delete expense?"
        description={
          deletingExpense
            ? `Delete "${deletingExpense.description}" (${formatCurrency(deletingExpense.amount)})? This action cannot be undone.`
            : ''
        }
        onConfirm={() => deletingExpense && deleteMutation.mutate(deletingExpense._id)}
        isLoading={deleteMutation.isPending}
      />
    </AppShell>
  );
}
