'use client';

import { AlertTriangle, CheckCircle2, Pencil, ShieldAlert, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { BudgetOverview } from '@/types';
import { formatMonthYear } from '@/utils/date';
import { formatCurrency } from '@/utils/format';

interface BudgetCardProps {
  overview: BudgetOverview;
  onEditBudget: () => void;
  onDeleteBudget?: () => void;
}

export function BudgetCard({ overview, onEditBudget, onDeleteBudget }: BudgetCardProps) {
  const hasBudget = overview.totalBudget > 0;
  const clampedPercent = Math.min(100, Math.max(0, overview.utilizationPercentage));

  const barColor =
    overview.alertLevel === 'exceeded'
      ? 'bg-red-600'
      : overview.alertLevel === 'warning'
        ? 'bg-amber-500'
        : 'bg-blue-600';

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <div>
          <CardTitle>Monthly Budget</CardTitle>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {formatMonthYear(overview.month)}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" onClick={onEditBudget}>
            <Pencil className="h-3.5 w-3.5" />
            <span>{hasBudget ? 'Edit' : 'Set Budget'}</span>
          </Button>
          {hasBudget && onDeleteBudget && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDeleteBudget}
              aria-label="Delete monthly budget"
              className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {!hasBudget ? (
          <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 p-4 text-sm text-slate-700 dark:text-slate-300">
            <p className="font-medium text-slate-900 dark:text-slate-100">
              No budget set for {formatMonthYear(overview.month)}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Spent so far: <span className="font-semibold tabular-nums">{formatCurrency(overview.totalSpent)}</span>. Set a monthly limit to track utilization and daily safe spending.
            </p>
          </div>
        ) : (
          <>
            {overview.alertLevel === 'exceeded' && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>
                  Budget exceeded ({overview.utilizationPercentage}% used). Daily safe spend is paused at ₹0.
                </span>
              </div>
            )}

            {overview.alertLevel === 'warning' && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs font-medium text-amber-800 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  Warning: You have used {overview.utilizationPercentage}% of your monthly budget.
                </span>
              </div>
            )}

            {overview.alertLevel === 'none' && (
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>On track ({overview.utilizationPercentage}% used)</span>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-baseline justify-between text-sm tabular-nums">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(overview.totalSpent)} spent
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  of {formatCurrency(overview.totalBudget)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${clampedPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Remaining</p>
                <p
                  className={`mt-0.5 font-semibold tabular-nums ${
                    overview.remainingBudget >= 0
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {formatCurrency(overview.remainingBudget)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Safe / Day</p>
                <p className="mt-0.5 font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                  {formatCurrency(overview.dailySafeSpending)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Days Left</p>
                <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {overview.daysRemainingInMonth}
                </p>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
