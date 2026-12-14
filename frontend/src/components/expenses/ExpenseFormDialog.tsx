'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { categoryService } from '@/services/category.service';
import { transactionService } from '@/services/transaction.service';
import { PAYMENT_METHODS, type PaymentMethod, type Transaction } from '@/types';
import { getCurrentTimeIST, getTodayIST } from '@/utils/date';
import { CategoryIcon } from '@/utils/icons';

const expenseFormSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: 'Enter a valid amount' })
    .positive('Amount must be greater than ₹0'),
  categoryId: z.string().min(1, 'Select a category'),
  description: z.string().trim().min(1, 'Description is required').max(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time'),
  paymentMethod: z.enum(['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Bank Transfer']),
  notes: z.string().max(500).optional(),
});

type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

interface ExpenseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense?: Transaction | null;
  defaultPaymentMethod?: PaymentMethod;
}

export function ExpenseFormDialog({
  open,
  onOpenChange,
  expense,
  defaultPaymentMethod = 'UPI',
}: ExpenseFormDialogProps) {
  const queryClient = useQueryClient();
  const isEdit = Boolean(expense);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', false],
    queryFn: () => categoryService.list(false),
    enabled: open,
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      amount: undefined as unknown as number,
      categoryId: '',
      description: '',
      date: getTodayIST(),
      time: getCurrentTimeIST(),
      paymentMethod: defaultPaymentMethod,
      notes: '',
    },
  });

  useEffect(() => {
    if (!open) return;

    if (expense) {
      const catId =
        typeof expense.categoryId === 'string'
          ? expense.categoryId
          : expense.categoryId?._id || '';
      reset({
        amount: expense.amount,
        categoryId: catId,
        description: expense.description,
        date: expense.date,
        time: expense.time,
        paymentMethod: expense.paymentMethod,
        notes: expense.notes || '',
      });
    } else {
      reset({
        amount: undefined as unknown as number,
        categoryId: categories[0]?._id || '',
        description: '',
        date: getTodayIST(),
        time: getCurrentTimeIST(),
        paymentMethod: defaultPaymentMethod,
        notes: '',
      });
    }
  }, [open, expense, categories, defaultPaymentMethod, reset]);

  const mutation = useMutation({
    mutationFn: (values: ExpenseFormValues) => {
      if (isEdit && expense) {
        return transactionService.update(expense._id, values);
      }
      return transactionService.create(values);
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Expense updated' : 'Expense recorded');
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not save expense');
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Expense' : 'Quick Add Expense'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update transaction amount, category, or payment method.'
              : 'Record what you spent in seconds.'}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="mt-4 space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="expense-amount">Amount (₹)</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-400">
                ₹
              </span>
              <Input
                id="expense-amount"
                type="number"
                step="0.01"
                inputMode="decimal"
                placeholder="0"
                autoFocus={!isEdit}
                className="pl-8 text-lg font-semibold tabular-nums"
                {...register('amount')}
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.amount.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-description">Description</Label>
            <Input
              id="expense-description"
              placeholder="e.g., Lunch, Metro pass, Groceries"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Category</Label>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat._id} value={cat._id}>
                        <span className="inline-flex items-center gap-2">
                          <CategoryIcon name={cat.icon} className="h-4 w-4 text-blue-600" />
                          <span>{cat.name}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.categoryId && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Payment Method</Label>
            <Controller
              control={control}
              name="paymentMethod"
              render={({ field }) => (
                <div className="flex flex-wrap gap-2">
                  {PAYMENT_METHODS.map((method) => {
                    const selected = field.value === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => field.onChange(method)}
                        className={cn(
                          'min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                          selected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800'
                        )}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="expense-date">Date</Label>
              <Input id="expense-date" type="date" {...register('date')} />
              {errors.date && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.date.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="expense-time">Time</Label>
              <Input id="expense-time" type="time" {...register('time')} />
              {errors.time && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.time.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-notes">Notes (Optional)</Label>
            <Input
              id="expense-notes"
              placeholder="Add any extra details"
              {...register('notes')}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending} className="min-w-[130px]">
              {mutation.isPending
                ? 'Saving...'
                : isEdit
                  ? 'Save Changes'
                  : 'Save Expense'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
