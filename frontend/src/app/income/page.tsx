'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDownLeft, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DeleteConfirmDialog } from '@/components/expenses/DeleteConfirmDialog';
import { IncomeFormDialog } from '@/components/income/IncomeFormDialog';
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
import { useDebounce } from '@/hooks/useDebounce';
import { incomeService } from '@/services/income.service';
import { INCOME_TYPES, type IncomeType, type Transaction } from '@/types';
import { formatDisplayDate, formatDisplayTime, formatMonthYear, getCurrentMonthIST } from '@/utils/date';
import { formatCurrency } from '@/utils/format';

export default function IncomePage() {
  const queryClient = useQueryClient();

  const [month, setMonth] = useState(getCurrentMonthIST());
  const [incomeType, setIncomeType] = useState<string>('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [addOpen, setAddOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Transaction | null>(null);
  const [deletingIncome, setDeletingIncome] = useState<Transaction | null>(null);

  const incomeQuery = useQuery({
    queryKey: ['income', { month, incomeType, search: debouncedSearch }],
    queryFn: () =>
      incomeService.list({
        month: month || undefined,
        incomeType: incomeType === 'all' ? undefined : (incomeType as IncomeType),
        search: debouncedSearch || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => incomeService.remove(id),
    onSuccess: () => {
      toast.success('Income entry deleted');
      queryClient.invalidateQueries({ queryKey: ['income'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setDeletingIncome(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not delete income entry');
    },
  });

  const items = incomeQuery.data?.items || [];
  const summary = incomeQuery.data?.summary || {
    filteredTotal: 0,
    filteredCount: 0,
    monthlyTotal: 0,
    allTimeTotal: 0,
    month: month || getCurrentMonthIST(),
  };

  return (
    <AppShell title="Income">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Income
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Track your salary, freelance work, and other earnings
            </p>
          </div>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Income
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {month ? `Monthly Income (${formatMonthYear(month)})` : 'Filtered Income Total'}
              </p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {formatCurrency(month ? summary.monthlyTotal : summary.filteredTotal)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                All-Time Total Income
              </p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatCurrency(summary.allTimeTotal)}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search income..."
                  className="pl-10"
                />
              </div>

              <div>
                <Input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  aria-label="Filter by month"
                />
              </div>

              <div>
                <Select value={incomeType} onValueChange={setIncomeType}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Income Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Income Types</SelectItem>
                    {INCOME_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {incomeQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="font-medium text-slate-800 dark:text-slate-200">
                No income records found
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Add your monthly salary or additional income to calculate savings accurately.
              </p>
              <div className="mt-4">
                <Button onClick={() => setAddOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Add Income
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 p-4 hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                      <ArrowDownLeft className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.description}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.incomeType} · {formatDisplayDate(item.date)}{' '}
                        {formatDisplayTime(item.time)}
                        {item.notes ? ` · ${item.notes}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      +{formatCurrency(item.amount)}
                    </span>
                    <button
                      type="button"
                      aria-label="Edit income"
                      onClick={() => setEditingIncome(item)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete income"
                      onClick={() => setDeletingIncome(item)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <IncomeFormDialog
        open={addOpen || Boolean(editingIncome)}
        onOpenChange={(open) => {
          if (!open) {
            setAddOpen(false);
            setEditingIncome(null);
          }
        }}
        income={editingIncome}
      />

      <DeleteConfirmDialog
        open={Boolean(deletingIncome)}
        onOpenChange={(open) => !open && setDeletingIncome(null)}
        title="Delete income record?"
        description={
          deletingIncome
            ? `Delete "${deletingIncome.description}" (+${formatCurrency(deletingIncome.amount)})? This action cannot be undone.`
            : ''
        }
        onConfirm={() => deletingIncome && deleteMutation.mutate(deletingIncome._id)}
        isLoading={deleteMutation.isPending}
      />
    </AppShell>
  );
}
