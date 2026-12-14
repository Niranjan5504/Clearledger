'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompactCurrency, formatCurrency } from '@/utils/format';

interface PaymentMethodRow {
  method: string;
  amount: number;
  count: number;
  percentage: number;
}

export function PaymentMethodChart({ data }: { data: PaymentMethodRow[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        No payment method data in this range.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="method"
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v: number) => formatCompactCurrency(v)}
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
              width={54}
            />
            <Tooltip
              formatter={(value: number) => [formatCurrency(value), 'Spent']}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="amount" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={42} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
        {data.map((row) => (
          <div key={row.method} className="flex items-center justify-between py-2">
            <span className="font-medium text-slate-800 dark:text-slate-200">{row.method}</span>
            <span className="tabular-nums text-slate-600 dark:text-slate-300">
              {formatCurrency(row.amount)} · {row.count} txns ({row.percentage}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
