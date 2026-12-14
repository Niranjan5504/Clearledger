'use client';

import { ArrowDownLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Transaction, TransactionCategoryRef } from '@/types';
import { formatDisplayDate, formatDisplayTime } from '@/utils/date';
import { formatCurrency } from '@/utils/format';
import { CategoryIcon } from '@/utils/icons';

export function RecentTransactions({
  transactions,
  onSelectExpense,
}: {
  transactions: Transaction[];
  onSelectExpense?: (tx: Transaction) => void;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle>Recent Transactions</CardTitle>
        <Link
          href="/expenses"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
        >
          <span>View all</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>

      <CardContent>
        {transactions.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No transactions recorded yet. Add your first expense or income to see it here.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {transactions.map((tx) => {
              const isIncome = tx.type === 'income';
              const category =
                !isIncome && typeof tx.categoryId === 'object' && tx.categoryId !== null
                  ? (tx.categoryId as TransactionCategoryRef)
                  : null;

              const RowWrapper = !isIncome && onSelectExpense ? 'button' : 'div';

              return (
                <RowWrapper
                  key={tx._id}
                  {...(!isIncome && onSelectExpense
                    ? {
                        type: 'button' as const,
                        onClick: () => onSelectExpense(tx),
                      }
                    : {})}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-blue-50/40 dark:hover:bg-slate-800/40 rounded-lg px-1 -mx-1 cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                        isIncome
                          ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                          : 'border-blue-100 dark:border-slate-800 bg-blue-50/80 dark:bg-slate-800 text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <CategoryIcon name={category?.icon} className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {tx.description}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {isIncome ? tx.incomeType : category?.name || 'Uncategorized'} ·{' '}
                        {tx.paymentMethod} · {formatDisplayDate(tx.date)}{' '}
                        {formatDisplayTime(tx.time)}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`shrink-0 text-sm font-semibold tabular-nums ${
                      isIncome
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {isIncome ? `+${formatCurrency(tx.amount)}` : `-${formatCurrency(tx.amount)}`}
                  </p>
                </RowWrapper>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
