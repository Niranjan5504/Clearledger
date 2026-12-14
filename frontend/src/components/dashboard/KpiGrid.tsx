import { Card, CardContent } from '@/components/ui/card';
import type { DashboardSummary } from '@/types';
import { formatCurrency } from '@/utils/format';

export function KpiGrid({ summary }: { summary: DashboardSummary }) {
  const items = [
    {
      label: 'Total Income',
      value: formatCurrency(summary.totalIncome),
      subtext: `${formatCurrency(summary.monthlyIncome)} this month`,
      tone: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(summary.totalExpenses),
      subtext: `${formatCurrency(summary.monthlySpending)} this month`,
      tone: 'text-slate-900 dark:text-slate-100',
    },
    {
      label: 'Remaining Balance',
      value: formatCurrency(summary.remainingBalance),
      subtext:
        summary.remainingBalance >= 0
          ? 'Net available across all records'
          : 'Expenses exceed total income',
      tone:
        summary.remainingBalance >= 0
          ? 'text-blue-700 dark:text-blue-400'
          : 'text-red-600 dark:text-red-400',
    },
    {
      label: 'Total Savings',
      value: formatCurrency(summary.totalSavings),
      subtext: `${formatCurrency(summary.monthlySavings)} saved this month`,
      tone: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: 'Monthly Spending',
      value: formatCurrency(summary.monthlySpending),
      subtext: `Avg ${formatCurrency(summary.averageDailySpending)} / day`,
      tone: 'text-blue-700 dark:text-blue-400',
    },
    {
      label: 'Daily Spending',
      value: formatCurrency(summary.dailySpending),
      subtext: `Today (${summary.today})`,
      tone: 'text-slate-900 dark:text-slate-100',
    },
  ];

  return (
    <section aria-label="Financial overview" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label} className="transition-colors hover:border-blue-200 dark:hover:border-blue-900">
          <CardContent className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className={`mt-1.5 text-xl sm:text-2xl font-bold tracking-tight tabular-nums ${item.tone}`}>
              {item.value}
            </p>
            <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {item.subtext}
            </p>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
