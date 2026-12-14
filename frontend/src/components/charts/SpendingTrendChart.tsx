'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompactCurrency, formatCurrency } from '@/utils/format';

interface DailyPoint {
  date: string;
  day?: number;
  amount: number;
  count: number;
}

export function SpendingTrendChart({
  data,
  height = 250,
}: {
  data: DailyPoint[];
  height?: number;
}) {
  const hasSpending = data.some((d) => d.amount > 0);

  if (!hasSpending) {
    return (
      <div
        className="flex items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400"
        style={{ height }}
      >
        No expenses recorded for this period yet.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="blueSpendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(val: string) => val.slice(8)}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            minTickGap={18}
          />
          <YAxis
            tickFormatter={(val: number) => formatCompactCurrency(val)}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            width={54}
          />
          <Tooltip
            formatter={(value: number) => [formatCurrency(value), 'Spent']}
            labelFormatter={(label: string) => `Date: ${label}`}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              fontSize: '12px',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
            }}
          />
          <Area
            type="monotone"
            dataKey="amount"
            stroke="#2563EB"
            strokeWidth={2}
            fill="url(#blueSpendFill)"
            activeDot={{ r: 4, fill: '#1D4ED8' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
