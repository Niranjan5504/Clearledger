'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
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
import { cn } from '@/lib/utils';
import { incomeService } from '@/services/income.service';
import { INCOME_TYPES, type Transaction } from '@/types';
import { getCurrentTimeIST, getTodayIST } from '@/utils/date';

const incomeFormSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: 'Enter a valid amount' })
    .positive('Amount must be greater than ₹0'),
  incomeType: z.enum([
    'Monthly Salary',
    'Additional Income',
    'Freelance Income',
    'Other Income',
  ]),
  description: z.string().trim().min(1, 'Description is required').max(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time'),
  notes: z.string().max(500).optional(),
});

type IncomeFormValues = z.infer<typeof incomeFormSchema>;

interface IncomeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  income?: Transaction | null;
}

export function IncomeFormDialog({ open, onOpenChange, income }: IncomeFormDialogProps) {
  const queryClient = useQueryClient();
  const isEdit = Boolean(income);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IncomeFormValues>({
    resolver: zodResolver(incomeFormSchema),
    defaultValues: {
      amount: undefined as unknown as number,
      incomeType: 'Monthly Salary',
      description: '',
      date: getTodayIST(),
      time: getCurrentTimeIST(),
      notes: '',
    },
  });

  useEffect(() => {
    if (!open) return;

    if (income) {
      reset({
        amount: income.amount,
        incomeType: income.incomeType || 'Monthly Salary',
        description: income.description,
        date: income.date,
        time: income.time,
        notes: income.notes || '',
      });
    } else {
      reset({
        amount: undefined as unknown as number,
        incomeType: 'Monthly Salary',
        description: '',
        date: getTodayIST(),
        time: getCurrentTimeIST(),
        notes: '',
      });
    }
  }, [open, income, reset]);

  const mutation = useMutation({
    mutationFn: (values: IncomeFormValues) => {
      if (isEdit && income) {
        return incomeService.update(income._id, values);
      }
      return incomeService.create(values);
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Income updated' : 'Income recorded');
      queryClient.invalidateQueries({ queryKey: ['income'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not save income');
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Income' : 'Add Income'}</DialogTitle>
          <DialogDescription>
            Record salary, freelance work, or additional earnings.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="mt-4 space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="income-amount">Amount (₹)</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-400">
                ₹
              </span>
              <Input
                id="income-amount"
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
            <Label>Income Type</Label>
            <Controller
              control={control}
              name="incomeType"
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-2">
                  {INCOME_TYPES.map((type) => {
                    const selected = field.value === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => field.onChange(type)}
                        className={cn(
                          'min-h-[40px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer text-left',
                          selected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800'
                        )}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="income-description">Description</Label>
            <Input
              id="income-description"
              placeholder="e.g., November Salary, Client Project"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="income-date">Date</Label>
              <Input id="income-date" type="date" {...register('date')} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="income-time">Time</Label>
              <Input id="income-time" type="time" {...register('time')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="income-notes">Notes (Optional)</Label>
            <Input id="income-notes" placeholder="Optional details" {...register('notes')} />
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
              {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Income'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
