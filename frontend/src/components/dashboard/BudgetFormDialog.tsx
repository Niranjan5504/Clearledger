'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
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
import { budgetService } from '@/services/budget.service';
import { formatMonthYear } from '@/utils/date';

const budgetSchema = z.object({
  monthlyLimit: z.coerce
    .number({ invalid_type_error: 'Enter a valid amount' })
    .min(1, 'Budget must be at least ₹1'),
});

type BudgetValues = z.infer<typeof budgetSchema>;

interface BudgetFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  month: string;
  currentLimit?: number;
}

export function BudgetFormDialog({
  open,
  onOpenChange,
  month,
  currentLimit,
}: BudgetFormDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BudgetValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: { monthlyLimit: currentLimit || undefined },
  });

  useEffect(() => {
    if (open) {
      reset({ monthlyLimit: currentLimit && currentLimit > 0 ? currentLimit : undefined });
    }
  }, [open, currentLimit, reset]);

  const mutation = useMutation({
    mutationFn: (values: BudgetValues) =>
      budgetService.save({ month, monthlyLimit: values.monthlyLimit }),
    onSuccess: () => {
      toast.success('Monthly budget saved');
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not save budget');
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {currentLimit && currentLimit > 0 ? 'Edit Monthly Budget' : 'Set Monthly Budget'}
          </DialogTitle>
          <DialogDescription>
            Target expense limit for {formatMonthYear(month)}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="mt-4 space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="budget-limit">Monthly Limit (₹)</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-400">
                ₹
              </span>
              <Input
                id="budget-limit"
                type="number"
                step="1"
                inputMode="decimal"
                placeholder="25000"
                autoFocus
                className="pl-8 text-lg font-semibold tabular-nums"
                {...register('monthlyLimit')}
              />
            </div>
            {errors.monthlyLimit && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.monthlyLimit.message}
              </p>
            )}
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
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : 'Save Budget'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
