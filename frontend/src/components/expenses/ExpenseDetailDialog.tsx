'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Transaction, TransactionCategoryRef } from '@/types';
import { formatDisplayDate, formatDisplayTime } from '@/utils/date';
import { formatCurrency } from '@/utils/format';
import { CategoryIcon } from '@/utils/icons';

interface ExpenseDetailDialogProps {
  expense: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (expense: Transaction) => void;
  onDelete: (expense: Transaction) => void;
}

export function ExpenseDetailDialog({
  expense,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: ExpenseDetailDialogProps) {
  if (!expense) return null;

  const category =
    typeof expense.categoryId === 'object' && expense.categoryId !== null
      ? (expense.categoryId as TransactionCategoryRef)
      : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Expense Details</DialogTitle>
          <DialogDescription>Recorded in Asia/Kolkata (IST)</DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          <div className="flex items-center justify-between rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 p-4 border border-blue-100 dark:border-blue-900/50">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-800 text-blue-600 dark:text-blue-400">
                <CategoryIcon name={category?.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                  {expense.description}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {category?.name || 'Uncategorized'}
                </p>
              </div>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums shrink-0 pl-3">
              {formatCurrency(expense.amount)}
            </p>
          </div>

          <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Date</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                {formatDisplayDate(expense.date)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Time</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                {formatDisplayTime(expense.time)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Payment Method</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {expense.paymentMethod}
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="text-slate-500 dark:text-slate-400 mb-1">Notes</dt>
              <dd className="text-slate-800 dark:text-slate-200">
                {expense.notes ? expense.notes : 'No notes added'}
              </dd>
            </div>
          </dl>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                onDelete(expense);
              }}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
            <Button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onEdit(expense);
              }}
            >
              <Pencil className="h-4 w-4" />
              Edit Expense
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
