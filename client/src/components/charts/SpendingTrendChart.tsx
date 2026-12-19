import { TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompactINR, formatINR } from '../../lib/formatters';
import type { TrendPoint } from '../../types/expense';
import { EmptyState } from '../ui/EmptyState';

interface SpendingTrendChartProps {
  data: TrendPoint[];
  emptyMessage?: string;
}

interface TooltipPayloadItem {
  payload: TrendPoint;
}

function CustomTrendTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="glass-modal rounded-2xl px-3.5 py-2.5 shadow-xl">
      <p className="font-mono text-[10px] tracking-[0.12em] text-black/60 uppercase dark:text-white/60">
        {point.date} · {point.label}
      </p>
      <p className="tabular-nums mt-1 text-sm font-bold text-[#0a0a0a] dark:text-[#ccff00]">
        {formatINR(point.total)}
      </p>
      <p className="font-mono text-[10px] text-black/60 dark:text-white/60">
        {point.count} {point.count === 1 ? 'transaction' : 'transactions'}
      </p>
    </div>
  );
}

export function SpendingTrendChart({
  data,
  emptyMessage = 'No expenses recorded in this time window yet.',
}: SpendingTrendChartProps) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={<TrendingUp className="h-5 w-5" />}
        title="No spending trend yet"
        description={emptyMessage}
      />
    );
  }

  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="spendwiseTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--sw-chart-line)" stopOpacity={0.28} />
              <stop offset="95%" stopColor="var(--sw-chart-line)" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 5"
            vertical={false}
            stroke="var(--sw-chart-grid)"
          />
          <XAxis
            dataKey="label"
            tick={{
              fontSize: 10,
              fill: 'var(--sw-chart-tick)',
              fontFamily: 'JetBrains Mono, monospace',
            }}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={formatCompactINR}
            tick={{
              fontSize: 10,
              fill: 'var(--sw-chart-tick)',
              fontFamily: 'JetBrains Mono, monospace',
            }}
            tickLine={false}
            axisLine={false}
            width={58}
          />
          <Tooltip
            content={<CustomTrendTooltip />}
            cursor={{ stroke: 'var(--sw-chart-grid)', strokeWidth: 1 }}
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke="var(--sw-chart-line)"
            strokeWidth={2.25}
            fill="url(#spendwiseTrendFill)"
            activeDot={{
              r: 5,
              strokeWidth: 2,
              stroke: '#0c0c0c',
              fill: 'var(--sw-chart-line)',
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
