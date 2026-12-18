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
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Reporting Window: {periodLabel}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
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
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {period === 'custom' && (
          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end dark:border-slate-800">
            <div>
              <label
                htmlFor="analytics-start"
                className="block text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400"
              >
                Start Date
              </label>
              <input
                id="analytics-start"
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="analytics-end"
                className="block text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400"
              >
                End Date
              </label>
              <input
                id="analytics-end"
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
          className="flex items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-900/60 dark:bg-rose-950/30"
        >
          <div className="flex items-center gap-2.5 text-xs font-medium text-rose-800 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadAnalytics()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isLoading && !data ? (
        <div className="space-y-6">
          <StatCardsSkeleton />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ChartSkeleton heightClass="h-72" />
            </div>
            <div className="lg:col-span-5">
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
                accent="teal"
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

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <ChartCard
                title="Period Spending Trend"
                description={`Time series for ${dateWindowSubtitle}`}
                className="lg:col-span-7"
              >
                <SpendingTrendChart
                  data={data.trendSeries}
                  emptyMessage="No expenses found for this reporting period."
                />
              </ChartCard>

              <ChartCard
                title="Period Category Share"
                description={`Breakdown across categories for ${periodLabel.toLowerCase()}`}
                className="lg:col-span-5"
              >
                <CategoryDonutChart
                  data={data.categoryBreakdown}
                  emptyMessage="No category spending recorded in this period."
                />
              </ChartCard>
            </div>

            {/* Largest Expenses in Selected Period */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                Largest Expenses ({periodLabel})
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Top 5 highest-value transactions within {dateWindowSubtitle}
              </p>

              <div className="mt-4">
                {data.largestExpenses.length === 0 ? (
                  <EmptyState
                    icon={<IndianRupee className="h-5 w-5" />}
                    title="No expenses in this period"
                    description="Try selecting a wider period such as All Time or Year to Date."
                  />
                ) : (
                  <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {data.largestExpenses.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="tabular-nums flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                              {item.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <CategoryBadge category={item.category} />
                              <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                                {formatDisplayDate(item.date)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span className="tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-50">
                            {formatINR(item.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onEditExpense(item)}
                            aria-label={`Edit ${item.title}`}
                            title={`Edit ${item.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
