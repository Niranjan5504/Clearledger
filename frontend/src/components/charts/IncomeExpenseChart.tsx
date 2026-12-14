'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompactCurrency, formatCurrency } from '@/utils/format';

interface MonthlyComparisonItem {
  month: string;
  label: string;
  income: number;
  expenses: number;
  savings?: number;
}

export function IncomeExpenseChart({
  data,
  height = 250,
}: {
  data: MonthlyComparisonItem[];
  height?: number;
}) {
  const hasAnyData = data.some((d) => d.income > 0 || d.expenses > 0);

  if (!hasAnyData) {
    return (
      <div
        className="flex items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400"
        style={{ height }}
      >
        Add income and expenses to view monthly comparison.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(val: number) => formatCompactCurrency(val)}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            formatter={(value: number, name: string) => [formatCurrency(value), name]}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar dataKey="income" name="Income" fill="#16A34A" radius={[6, 6, 0, 0]} maxBarSize={28} />
          <Bar
            dataKey="expenses"
            name="Expenses"
            fill="#2563EB"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
