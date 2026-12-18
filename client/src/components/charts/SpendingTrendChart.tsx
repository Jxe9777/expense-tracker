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
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md dark:border-slate-700 dark:bg-slate-900">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {point.date} ({point.label})
      </p>
      <p className="tabular-nums mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-50">
        {formatINR(point.total)}
      </p>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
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
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="spendwiseTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0D9488" stopOpacity={0.24} />
              <stop offset="95%" stopColor="#0D9488" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#64748B' }}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={formatCompactINR}
            tick={{ fontSize: 11, fill: '#64748B' }}
            tickLine={false}
            axisLine={false}
            width={56}
          />
          <Tooltip content={<CustomTrendTooltip />} />
          <Area
            type="monotone"
            dataKey="total"
            stroke="#0D9488"
            strokeWidth={2}
            fill="url(#spendwiseTrendFill)"
            activeDot={{ r: 5, strokeWidth: 2, stroke: '#FFFFFF', fill: '#0D9488' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
