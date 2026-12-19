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
    <div className="glass-modal rounded-2xl px-3.5 py-2.5 shadow-xl">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: CATEGORY_META[item.category].color }}
        />
        <span className="font-mono text-[11px] font-semibold tracking-wider text-[#0a0a0a] uppercase dark:text-[#ebebeb]">
          {item.category}
        </span>
      </div>
      <p className="tabular-nums mt-1 text-sm font-bold text-[#0a0a0a] dark:text-[#ccff00]">
        {formatINR(item.total)}
      </p>
      <p className="font-mono text-[10px] text-black/60 dark:text-white/60">
        {item.percentage}% share · {item.count} {item.count === 1 ? 'item' : 'items'}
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
    <div className="flex flex-col gap-5">
      <div className="relative mx-auto h-52 w-full max-w-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={activeSlices}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius="65%"
              outerRadius="90%"
              paddingAngle={activeSlices.length > 1 ? 3 : 0}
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
          <span className="font-tech text-[10px] font-medium text-black/60 dark:text-white/60">
            Total
          </span>
          <span className="font-display tabular-nums mt-0.5 text-lg font-bold text-[#0a0a0a] dark:text-[#ebebeb]">
            {formatCompactINR(totalSpent)}
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        {data.map((item) => {
          const meta = CATEGORY_META[item.category];
          return (
            <div
              key={item.category}
              className="flex items-center justify-between gap-3 rounded-2xl border border-transparent px-3 py-2 text-sm transition-colors hover:border-black/8 hover:bg-black/[0.03] dark:hover:border-white/10 dark:hover:bg-white/[0.04]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span className="truncate font-medium text-[#0a0a0a] dark:text-[#ebebeb]">
                  {item.category}
                </span>
                <span className="font-mono tabular-nums text-[11px] text-black/50 dark:text-white/50">
                  ({item.count})
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="font-mono tabular-nums w-12 text-right text-[11px] font-medium text-black/60 dark:text-white/60">
                  {item.percentage.toFixed(1)}%
                </span>
                <span className="tabular-nums min-w-22 text-right text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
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
