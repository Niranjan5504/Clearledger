'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/utils/format';
import { CategoryIcon } from '@/utils/icons';

interface CategorySlice {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  amount: number;
  count: number;
  percentage: number;
}

const BLUE_SLATE_PALETTE = [
  '#1D4ED8',
  '#2563EB',
  '#3B82F6',
  '#0284C7',
  '#0EA5E9',
  '#6366F1',
  '#0D9488',
  '#475569',
  '#64748B',
];

export function CategoryBreakdownChart({ data }: { data: CategorySlice[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
        No category spending recorded for this period.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
      <div className="h-52 md:col-span-5">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={48}
              outerRadius={78}
              paddingAngle={2}
            >
              {data.map((entry, idx) => (
                <Cell
                  key={entry.categoryId || entry.name}
                  fill={entry.color || BLUE_SLATE_PALETTE[idx % BLUE_SLATE_PALETTE.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => [formatCurrency(value), 'Spent']}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2.5 md:col-span-7">
        {data.slice(0, 6).map((item, idx) => {
          const barColor = item.color || BLUE_SLATE_PALETTE[idx % BLUE_SLATE_PALETTE.length];
          return (
            <div key={item.categoryId || item.name} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <CategoryIcon name={item.icon} className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                  <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                    {item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatCurrency(item.amount)}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 w-10 text-right">
                    {item.percentage}%
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(3, item.percentage))}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
