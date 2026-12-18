import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calculator,
  Calendar,
  IndianRupee,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { OVERVIEW_TREND_PERIODS } from '../lib/constants';
import { formatDisplayDate, formatINR } from '../lib/formatters';
import type {
  BudgetStatus,
  Expense,
  NavPage,
  SummaryPeriod,
  SummaryResponse,
} from '../types/expense';
import { CategoryDonutChart } from '../components/charts/CategoryDonutChart';
import { SpendingTrendChart } from '../components/charts/SpendingTrendChart';
import { CategoryBadge } from '../components/ui/CategoryBadge';
import { ChartCard } from '../components/ui/ChartCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ChartSkeleton, StatCardsSkeleton } from '../components/ui/LoadingSkeleton';
import { StatCard } from '../components/ui/StatCard';

interface OverviewPageProps {
  summary: SummaryResponse | null;
  budgetStatus: BudgetStatus | null;
  trendPeriod: SummaryPeriod;
  onChangeTrendPeriod: (period: SummaryPeriod) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onNavigate: (page: NavPage) => void;
  onOpenAdd: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
  onLoadDemoData: () => Promise<void>;
  isSeedingDemo: boolean;
}

export function OverviewPage({
  summary,
  budgetStatus,
  trendPeriod,
  onChangeTrendPeriod,
  isLoading,
  error,
  onRetry,
  onNavigate,
  onOpenAdd,
  onEditExpense,
  onDeleteExpense,
  onLoadDemoData,
  isSeedingDemo,
}: OverviewPageProps) {
  if (error && !summary) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50/70 p-5 sm:flex-row sm:items-center dark:border-rose-900/60 dark:bg-rose-950/30"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-semibold text-rose-900 dark:text-rose-200">
              Unable to load dashboard data
            </h2>
            <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-rose-700"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (isLoading && !summary) {
    return (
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
    );
  }

  if (!summary) return null;

  const isDatabaseEmpty = summary.overall.transactionCount === 0;

  return (
    <div className="space-y-6">
      {/* Exceeded Monthly Budget Alert */}
      {budgetStatus?.isExceeded && budgetStatus.monthlyBudget !== null && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/80 px-4 py-3.5 sm:flex-row sm:items-center dark:border-rose-900/70 dark:bg-rose-950/40"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-semibold text-rose-900 dark:text-rose-200">
                Monthly budget exceeded for {budgetStatus.currentMonthLabel}
              </p>
              <p className="tabular-nums text-xs text-rose-700 dark:text-rose-300">
                Spent {formatINR(budgetStatus.currentMonthSpent)} against a{' '}
                {formatINR(budgetStatus.monthlyBudget)} limit (
                {budgetStatus.percentUsed}% used).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('budgets')}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-800 underline-offset-2 hover:underline dark:text-rose-300"
          >
            <span>Review budget</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Optional Demo Data Onboarding Banner when ledger is empty */}
      {isDatabaseEmpty && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-teal-200/80 bg-teal-50/60 p-5 sm:flex-row sm:items-center dark:border-teal-900/60 dark:bg-teal-950/30">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Welcome to SpendWise — your ledger is empty
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Record your first real expense to populate metrics and charts, or
              load optional sample demo data to explore the interface immediately.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onLoadDemoData}
              disabled={isSeedingDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-white px-3.5 py-2 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-50 disabled:opacity-60 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-300 dark:hover:bg-slate-800"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSeedingDemo ? 'Loading...' : 'Load Demo Data'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdd}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add First Expense</span>
            </button>
          </div>
        </div>
      )}

      {/* KPI Summary Cards */}
      <section aria-label="Key spending metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Spent"
            value={formatINR(summary.overall.totalSpent)}
            description="Cumulative spending across all recorded expenses"
            icon={<IndianRupee className="h-4.5 w-4.5" />}
            accent="teal"
          />
          <StatCard
            label="This Month"
            value={formatINR(summary.currentMonth.totalSpent)}
            description={`${summary.currentMonth.label} · ${summary.currentMonth.transactionCount} ${
              summary.currentMonth.transactionCount === 1
                ? 'transaction'
                : 'transactions'
            }`}
            icon={<Calendar className="h-4.5 w-4.5" />}
            accent={budgetStatus?.isExceeded ? 'rose' : 'default'}
          />
          <StatCard
            label="Total Transactions"
            value={String(summary.overall.transactionCount)}
            description="Total persisted expense entries in SQLite"
            icon={<Layers className="h-4.5 w-4.5" />}
            accent="default"
          />
          <StatCard
            label="Average Expense"
            value={formatINR(summary.overall.averageExpense)}
            description={
              summary.overall.transactionCount > 0
                ? 'Mean amount per recorded transaction'
                : 'No transactions recorded yet'
            }
            icon={<Calculator className="h-4.5 w-4.5" />}
            accent="amber"
          />
        </div>
      </section>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Spending Trend"
          description={
            summary.selectedPeriod.transactionCount > 0
              ? `${formatINR(summary.selectedPeriod.totalSpent)} across ${summary.selectedPeriod.transactionCount} ${
                  summary.selectedPeriod.transactionCount === 1
                    ? 'expense'
                    : 'expenses'
                } in selected window`
              : 'Daily and monthly spending aggregated from recorded expenses'
          }
          className="lg:col-span-7"
          action={
            <div
              role="group"
              aria-label="Trend time period"
              className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-950"
            >
              {OVERVIEW_TREND_PERIODS.map((opt) => {
                const active = trendPeriod === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeTrendPeriod(opt.value)}
                    aria-pressed={active}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          }
        >
          <SpendingTrendChart data={summary.trendSeries} />
        </ChartCard>

        <ChartCard
          title="Category Breakdown"
          description="All-time spending distribution across the five fixed categories"
          className="lg:col-span-5"
        >
          <CategoryDonutChart data={summary.overallCategoryBreakdown} />
        </ChartCard>
      </div>

      {/* Recent Transactions */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Recent Transactions
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Most recent entries sorted by expense date
            </p>
          </div>
          {summary.recentExpenses.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-4">
          {summary.recentExpenses.length === 0 ? (
            <EmptyState
              icon={<IndianRupee className="h-5 w-5" />}
              title="No recent transactions"
              description="Once you add expenses, your latest transactions will appear here for quick editing."
              action={
                <button
                  type="button"
                  onClick={onOpenAdd}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-700"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Expense</span>
                </button>
              }
            />
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {summary.recentExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {expense.title}
                      </p>
                      <CategoryBadge category={expense.category} />
                    </div>
                    <p className="tabular-nums mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatDisplayDate(expense.date)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {formatINR(expense.amount)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditExpense(expense)}
                        title={`Edit ${expense.title}`}
                        aria-label={`Edit ${expense.title}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(expense)}
                        title={`Delete ${expense.title}`}
                        aria-label={`Delete ${expense.title}`}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
