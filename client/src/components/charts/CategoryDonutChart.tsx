import { PieChart as PieChartIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CATEGORY_META } from '../../lib/constants';
import { formatCompactINR, formatINR } from '../../lib/formatters';
import type { CategoryBreakdownItem } from '../../types/expense';
import { EmptyState } from '../ui/EmptyState';

interface CategoryDonutChartProps {
  data: CategoryBreakdownItem[];
  emptyMessage?: string;
}

interface DonutTooltipPayload {
  payload: CategoryBreakdownItem;
}

function CustomDonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: DonutTooltipPayload[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: CATEGORY_META[item.category].color }}
        />
        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
          {item.category}
        </span>
      </div>
      <p className="tabular-nums mt-1 text-sm font-semibold text-slate-900 dark:text-slate-50">
        {formatINR(item.total)}
      </p>
      <p className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
        {item.percentage}% of spending · {item.count}{' '}
        {item.count === 1 ? 'item' : 'items'}
      </p>
    </div>
  );
}

export function CategoryDonutChart({
  data,
  emptyMessage = 'Add expenses to see how spending is distributed across categories.',
}: CategoryDonutChartProps) {
  const totalSpent = data.reduce((sum, item) => sum + item.total, 0);
  const activeSlices = data.filter((item) => item.total > 0);

  if (totalSpent <= 0 || activeSlices.length === 0) {
    return (
      <EmptyState
        icon={<PieChartIcon className="h-5 w-5" />}
        title="No category data yet"
        description={emptyMessage}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
      <div className="relative h-56 w-full sm:col-span-5">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={activeSlices}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius="62%"
              outerRadius="88%"
              paddingAngle={activeSlices.length > 1 ? 2 : 0}
              stroke="none"
            >
              {activeSlices.map((entry) => (
                <Cell
                  key={entry.category}
                  fill={CATEGORY_META[entry.category].color}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomDonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Total
          </span>
          <span className="tabular-nums mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-50">
            {formatCompactINR(totalSpent)}
          </span>
        </div>
      </div>

      <div className="space-y-2.5 sm:col-span-7">
        {data.map((item) => {
          const meta = CATEGORY_META[item.category];
          return (
            <div
              key={item.category}
              className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                  {item.category}
                </span>
                <span className="tabular-nums text-xs text-slate-400 dark:text-slate-500">
                  ({item.count})
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="tabular-nums w-12 text-right text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.percentage.toFixed(1)}%
                </span>
                <span className="tabular-nums min-w-22 text-right font-semibold text-slate-900 dark:text-slate-100">
                  {formatINR(item.total)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
