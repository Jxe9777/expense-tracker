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
import { CategoryDonutChart } from '../components/charts/CategoryDonutChart';
import { SpendingTrendChart } from '../components/charts/SpendingTrendChart';
import { CategoryBadge } from '../components/ui/CategoryBadge';
import { ChartCard } from '../components/ui/ChartCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ChartSkeleton, StatCardsSkeleton } from '../components/ui/LoadingSkeleton';
import { StatCard } from '../components/ui/StatCard';
import { OVERVIEW_TREND_PERIODS } from '../lib/constants';
import { formatDisplayDate, formatINR } from '../lib/formatters';
import type {
  BudgetStatus,
  Expense,
  NavPage,
  SummaryPeriod,
  SummaryResponse,
} from '../types/expense';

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
        className="flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-rose-500/30 bg-rose-500/10 p-6 backdrop-blur-2xl sm:flex-row sm:items-center"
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
          className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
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
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ChartSkeleton heightClass="h-72" />
          </div>
          <div className="lg:col-span-4">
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
          className="flex flex-col justify-between gap-3 rounded-[1.75rem] border border-rose-500/35 bg-rose-500/10 px-5 py-4 backdrop-blur-2xl sm:flex-row sm:items-center"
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
              <p className="tabular-nums mt-0.5 text-xs text-rose-700 dark:text-rose-300">
                Spent {formatINR(budgetStatus.currentMonthSpent)} against a{' '}
                {formatINR(budgetStatus.monthlyBudget)} limit (
                {budgetStatus.percentUsed}% used).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('budgets')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-500/25 dark:text-rose-200"
          >
            <span>Review budget</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Optional Demo Data Onboarding Banner when ledger is empty */}
      {isDatabaseEmpty && (
        <div className="glass-card flex flex-col justify-between gap-4 rounded-[2rem] border-emerald-600/25 p-6 sm:flex-row sm:items-center dark:border-[#ccff00]/25">
          <div>
            <p className="font-tech text-[10px] font-medium text-emerald-700 dark:text-[#ccff00]">
              // GETTING STARTED
            </p>
            <h2 className="mt-1 text-base font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
              Welcome to SpendWise — your ledger is empty
            </h2>
            <p className="mt-1 text-xs text-black/60 dark:text-white/60">
              Record your first real expense to populate metrics and charts, or
              load optional sample demo data to explore the interface immediately.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onLoadDemoData}
              disabled={isSeedingDemo}
              className="glass-nav inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#0a0a0a] transition-colors hover:border-black/25 disabled:opacity-60 dark:text-[#ebebeb] dark:hover:border-[#ccff00]/40"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-700 dark:text-[#ccff00]" aria-hidden="true" />
              <span>{isSeedingDemo ? 'Loading...' : 'Load Demo Data'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAdd}
              className="neon-pulse-btn inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>Add First Expense</span>
            </button>
          </div>
        </div>
      )}

      {/* KPI Bento Grid */}
      <section aria-label="Key spending metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Spent"
            value={formatINR(summary.overall.totalSpent)}
            description="Cumulative spending across all recorded expenses"
            icon={<IndianRupee className="h-4.5 w-4.5" />}
            featured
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
            accent={budgetStatus?.isExceeded ? 'rose' : 'teal'}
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

      {/* Bento Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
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
          className="lg:col-span-8"
          action={
            <div
              role="group"
              aria-label="Trend time period"
              className="glass-nav inline-flex flex-wrap gap-0.5 rounded-full p-1"
            >
              {OVERVIEW_TREND_PERIODS.map((opt) => {
                const active = trendPeriod === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeTrendPeriod(opt.value)}
                    aria-pressed={active}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-all ${
                      active
                        ? 'bg-[#0a0a0a] font-semibold text-white dark:bg-[#ccff00] dark:text-black'
                        : 'text-black/60 hover:text-[#0a0a0a] dark:text-white/60 dark:hover:text-white'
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
          className="lg:col-span-4"
        >
          <CategoryDonutChart data={summary.overallCategoryBreakdown} />
        </ChartCard>
      </div>

      {/* Recent Transactions */}
      <section className="glass-card glass-card-hover rounded-[2rem] p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
              Recent Transactions
            </h2>
            <p className="mt-1 text-xs text-black/60 dark:text-white/60">
              Most recent entries sorted by expense date
            </p>
          </div>
          {summary.recentExpenses.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="glass-nav inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:border-emerald-700/40 dark:text-[#ccff00] dark:hover:border-[#ccff00]/45"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="mt-5">
          {summary.recentExpenses.length === 0 ? (
            <EmptyState
              icon={<IndianRupee className="h-5 w-5" />}
              title="No recent transactions"
              description="Once you add expenses, your latest transactions will appear here for quick editing."
              action={
                <button
                  type="button"
                  onClick={onOpenAdd}
                  className="neon-pulse-btn inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  <span>Add Expense</span>
                </button>
              }
            />
          ) : (
            <div className="divide-y divide-black/8 dark:divide-white/8">
              {summary.recentExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex flex-col justify-between gap-3 py-3.5 transition-colors first:pt-1 last:pb-1 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="truncate text-sm font-medium text-[#0a0a0a] dark:text-[#ebebeb]">
                        {expense.title}
                      </p>
                      <CategoryBadge category={expense.category} />
                    </div>
                    <p className="font-mono tabular-nums mt-1 text-[11px] text-black/55 dark:text-white/55">
                      {formatDisplayDate(expense.date)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="tabular-nums text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                      {formatINR(expense.amount)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditExpense(expense)}
                        title={`Edit ${expense.title}`}
                        aria-label={`Edit ${expense.title}`}
                        className="rounded-full p-2 text-black/55 transition-colors hover:bg-black/6 hover:text-[#0a0a0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-[#ccff00] dark:focus-visible:outline-[#ccff00]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(expense)}
                        title={`Delete ${expense.title}`}
                        aria-label={`Delete ${expense.title}`}
                        className="rounded-full p-2 text-black/55 transition-colors hover:bg-rose-500/15 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 dark:text-white/55 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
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
