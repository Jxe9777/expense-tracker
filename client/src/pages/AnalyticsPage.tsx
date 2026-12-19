import {
  AlertCircle,
  Award,
  Calculator,
  IndianRupee,
  Layers,
  Pencil,
  RefreshCw,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CategoryDonutChart } from '../components/charts/CategoryDonutChart';
import { SpendingTrendChart } from '../components/charts/SpendingTrendChart';
import { CategoryBadge } from '../components/ui/CategoryBadge';
import { ChartCard } from '../components/ui/ChartCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ChartSkeleton, StatCardsSkeleton } from '../components/ui/LoadingSkeleton';
import { StatCard } from '../components/ui/StatCard';
import { apiClient, ApiClientError } from '../lib/api';
import { ANALYTICS_PERIODS } from '../lib/constants';
import {
  formatDisplayDate,
  formatINR,
  getTodayDateString,
} from '../lib/formatters';
import type {
  Expense,
  SummaryPeriod,
  SummaryResponse,
} from '../types/expense';

interface AnalyticsPageProps {
  refreshToken: number;
  onEditExpense: (expense: Expense) => void;
}

export function AnalyticsPage({
  refreshToken,
  onEditExpense,
}: AnalyticsPageProps) {
  const [period, setPeriod] = useState<SummaryPeriod>('current_month');
  const [customStart, setCustomStart] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [customEnd, setCustomEnd] = useState(() => getTodayDateString());
  const [data, setData] = useState<SummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const customRangeError =
    period === 'custom' && customStart && customEnd && customStart > customEnd
      ? 'Start date cannot be after end date.'
      : null;

  const loadAnalytics = useCallback(async () => {
    if (period === 'custom' && (!customStart || !customEnd || customStart > customEnd)) {
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.getSummary({
        period,
        startDate: period === 'custom' ? customStart : undefined,
        endDate: period === 'custom' ? customEnd : undefined,
      });
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load analytics data.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [period, customStart, customEnd]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics, refreshToken]);

  const periodLabel =
    ANALYTICS_PERIODS.find((p) => p.value === period)?.label ?? 'Selected Period';

  const dateWindowSubtitle = data?.selectedPeriod.startDate
    ? `${formatDisplayDate(data.selectedPeriod.startDate)} – ${formatDisplayDate(
        data.selectedPeriod.endDate ?? getTodayDateString(),
      )}`
    : 'All recorded expenses';

  return (
    <div className="space-y-6">
      {/* Period Selector Bar */}
      <div className="glass-card rounded-[2rem] p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
              Reporting Window: {periodLabel}
            </h2>
            <p className="font-mono mt-1 text-[11px] text-black/60 dark:text-white/60">
              Showing metrics and charts strictly for: {dateWindowSubtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label="Analytics period selector"
            className="flex flex-wrap gap-1.5"
          >
            {ANALYTICS_PERIODS.map((opt) => {
              const active = period === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPeriod(opt.value)}
                  aria-pressed={active}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition-all ${
                    active
                      ? 'bg-[#0a0a0a] font-semibold text-white shadow-sm dark:bg-[#ccff00] dark:text-black dark:shadow-[0_0_20px_rgba(204,255,0,0.28)]'
                      : 'border border-black/10 bg-white/50 text-black/65 hover:border-black/25 hover:text-[#0a0a0a] dark:border-white/10 dark:bg-white/[0.03] dark:text-white/65 dark:hover:border-[#ccff00]/40 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {period === 'custom' && (
          <div className="mt-4 flex flex-col gap-3 border-t border-black/8 pt-4 sm:flex-row sm:items-end dark:border-white/10">
            <div>
              <label
                htmlFor="analytics-start"
                className="font-tech block text-[10px] font-medium text-black/60 dark:text-white/60"
              >
                Start Date
              </label>
              <input
                id="analytics-start"
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="glass-input mt-1.5 rounded-xl px-3 py-2 font-mono text-xs text-[#0a0a0a] dark:text-[#ebebeb]"
              />
            </div>
            <div>
              <label
                htmlFor="analytics-end"
                className="font-tech block text-[10px] font-medium text-black/60 dark:text-white/60"
              >
                End Date
              </label>
              <input
                id="analytics-end"
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="glass-input mt-1.5 rounded-xl px-3 py-2 font-mono text-xs text-[#0a0a0a] dark:text-[#ebebeb]"
              />
            </div>
            {customRangeError && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {customRangeError}
              </p>
            )}
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-rose-500/35 bg-rose-500/10 p-4 backdrop-blur-2xl"
        >
          <div className="flex items-center gap-2.5 text-xs font-medium text-rose-800 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isLoading && !data ? (
        <div className="space-y-6">
          <StatCardsSkeleton />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <ChartSkeleton heightClass="h-72" />
            </div>
            <div className="lg:col-span-4">
              <ChartSkeleton heightClass="h-72" />
            </div>
          </div>
        </div>
      ) : (
        data && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Period Total"
                value={formatINR(data.selectedPeriod.totalSpent)}
                description={`Total spent in ${periodLabel.toLowerCase()}`}
                icon={<IndianRupee className="h-4.5 w-4.5" />}
                featured
              />
              <StatCard
                label="Period Transactions"
                value={String(data.selectedPeriod.transactionCount)}
                description={`Recorded entries (${dateWindowSubtitle})`}
                icon={<Layers className="h-4.5 w-4.5" />}
              />
              <StatCard
                label="Period Average"
                value={formatINR(data.selectedPeriod.averageExpense)}
                description="Average transaction size in this window"
                icon={<Calculator className="h-4.5 w-4.5" />}
                accent="teal"
              />
              <StatCard
                label="Top Category"
                value={
                  data.selectedPeriod.highestCategory
                    ? data.selectedPeriod.highestCategory.category
                    : '—'
                }
                description={
                  data.selectedPeriod.highestCategory
                    ? `${formatINR(data.selectedPeriod.highestCategory.total)} (${data.selectedPeriod.highestCategory.percentage}% of period)`
                    : 'No expenses in selected period'
                }
                icon={<Award className="h-4.5 w-4.5" />}
                accent="amber"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <ChartCard
                title="Period Spending Trend"
                description={`Time series for ${dateWindowSubtitle}`}
                className="lg:col-span-8"
              >
                <SpendingTrendChart
                  data={data.trendSeries}
                  emptyMessage="No expenses found for this reporting period."
                />
              </ChartCard>

              <ChartCard
                title="Period Category Share"
                description={`Breakdown across categories for ${periodLabel.toLowerCase()}`}
                className="lg:col-span-4"
              >
                <CategoryDonutChart
                  data={data.categoryBreakdown}
                  emptyMessage="No category spending recorded in this period."
                />
              </ChartCard>
            </div>

            {/* Largest Expenses in Selected Period */}
            <section className="glass-card glass-card-hover rounded-[2rem] p-6">
              <h3 className="font-display text-xl font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                Largest Expenses ({periodLabel})
              </h3>
              <p className="mt-1 text-xs text-black/60 dark:text-white/60">
                Top 5 highest-value transactions within {dateWindowSubtitle}
              </p>

              <div className="mt-5">
                {data.largestExpenses.length === 0 ? (
                  <EmptyState
                    icon={<IndianRupee className="h-5 w-5" />}
                    title="No expenses in this period"
                    description="Try selecting a wider period such as All Time or Year to Date."
                  />
                ) : (
                  <div className="divide-y divide-black/8 dark:divide-white/8">
                    {data.largestExpenses.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span className="font-mono tabular-nums flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/12 bg-black/5 text-xs font-semibold text-[#0a0a0a] dark:border-[#ccff00]/30 dark:bg-[#ccff00]/10 dark:text-[#ccff00]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#0a0a0a] dark:text-[#ebebeb]">
                              {item.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <CategoryBadge category={item.category} />
                              <span className="font-mono tabular-nums text-[11px] text-black/55 dark:text-white/55">
                                {formatDisplayDate(item.date)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span className="tabular-nums text-sm font-bold text-[#0a0a0a] dark:text-[#ebebeb]">
                            {formatINR(item.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onEditExpense(item)}
                            aria-label={`Edit ${item.title}`}
                            title={`Edit ${item.title}`}
                            className="rounded-full p-2 text-black/55 transition-colors hover:bg-black/6 hover:text-[#0a0a0a] dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-[#ccff00]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )
      )}
    </div>
  );
}
