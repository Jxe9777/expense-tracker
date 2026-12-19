import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  PiggyBank,
  Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiClientError } from '../lib/api';
import { formatINR } from '../lib/formatters';
import type { BudgetStatus } from '../types/expense';

interface BudgetsPageProps {
  budgetStatus: BudgetStatus | null;
  isLoading: boolean;
  onSaveBudget: (amount: number | null) => Promise<void>;
}

export function BudgetsPage({
  budgetStatus,
  isLoading,
  onSaveBudget,
}: BudgetsPageProps) {
  const [amountInput, setAmountInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (budgetStatus?.monthlyBudget !== null && budgetStatus?.monthlyBudget !== undefined) {
      setAmountInput(String(budgetStatus.monthlyBudget));
    } else {
      setAmountInput('');
    }
  }, [budgetStatus?.monthlyBudget]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const trimmed = amountInput.trim();
    const parsed = Number(trimmed);

    if (!trimmed || !Number.isFinite(parsed) || parsed <= 0) {
      setValidationError('Monthly budget must be a positive number greater than 0.');
      return;
    }

    setValidationError(null);
    setIsSaving(true);
    try {
      await onSaveBudget(Math.round(parsed * 100) / 100);
    } catch (err) {
      setValidationError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to save monthly budget.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearBudget = async () => {
    if (isSaving) return;
    setValidationError(null);
    setIsSaving(true);
    try {
      await onSaveBudget(null);
    } catch (err) {
      setValidationError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to remove monthly budget.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const rawPercent = budgetStatus?.percentUsed ?? 0;
  const progressWidth =
    budgetStatus?.percentUsed !== null && budgetStatus?.percentUsed !== undefined
      ? Math.min(budgetStatus.percentUsed, 100)
      : 0;

  // Dynamic bar gradient: lime -> amber -> red as utilization climbs
  const progressBarClass = budgetStatus?.isExceeded
    ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-red-500 shadow-[0_0_20px_rgba(244,63,94,0.45)]'
    : rawPercent >= 75
      ? 'bg-gradient-to-r from-emerald-600 via-amber-500 to-orange-500 dark:from-[#ccff00] dark:via-amber-400 dark:to-orange-500 dark:shadow-[0_0_18px_rgba(245,158,11,0.35)]'
      : 'bg-gradient-to-r from-emerald-600 to-lime-600 dark:from-[#10b981] dark:to-[#ccff00] dark:shadow-[0_0_18px_rgba(204,255,0,0.32)]';

  const statusValueColor = budgetStatus?.isExceeded
    ? 'text-rose-600 dark:text-rose-400'
    : rawPercent >= 75
      ? 'text-amber-700 dark:text-amber-300'
      : 'text-emerald-700 dark:text-[#ccff00]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Current Month Utilization */}
      <section className="glass-card glass-card-hover rounded-[2rem] p-6 sm:p-7 lg:col-span-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-tech text-[10px] font-medium text-emerald-700 dark:text-[#ccff00]">
              // UTILIZATION
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
              {budgetStatus?.currentMonthLabel ?? 'Current Month'} Budget Status
            </h2>
            <p className="mt-1 text-xs text-black/60 dark:text-white/60">
              Real-time spending tracked against your persisted SQLite monthly target
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-700/20 bg-emerald-600/12 text-emerald-800 dark:border-[#ccff00]/30 dark:bg-[#ccff00]/12 dark:text-[#ccff00]">
            <PiggyBank className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        {isLoading && !budgetStatus ? (
          <div className="mt-6 h-36 animate-pulse rounded-[1.5rem] bg-black/6 dark:bg-white/[0.05]" />
        ) : budgetStatus && budgetStatus.monthlyBudget !== null ? (
          <div className="mt-6 space-y-6">
            {budgetStatus.isExceeded ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-[1.5rem] border border-rose-500/35 bg-rose-500/12 p-4 backdrop-blur-xl"
              >
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                    Budget Exceeded
                  </p>
                  <p className="tabular-nums mt-0.5 text-xs text-rose-800 dark:text-rose-300">
                    You have spent {formatINR(Math.abs(budgetStatus.remaining ?? 0))} over
                    your {formatINR(budgetStatus.monthlyBudget)} monthly budget.
                  </p>
                </div>
              </div>
            ) : (
              <div
                className={`flex items-start gap-3 rounded-[1.5rem] border p-4 backdrop-blur-xl ${
                  rawPercent >= 75
                    ? 'border-amber-500/35 bg-amber-500/10'
                    : 'border-emerald-600/25 bg-emerald-500/10 dark:border-[#ccff00]/25 dark:bg-[#ccff00]/[0.07]'
                }`}
              >
                <CheckCircle2
                  className={`mt-0.5 h-5 w-5 shrink-0 ${statusValueColor}`}
                  aria-hidden="true"
                />
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      rawPercent >= 75
                        ? 'text-amber-900 dark:text-amber-200'
                        : 'text-emerald-950 dark:text-[#ccff00]'
                    }`}
                  >
                    {rawPercent >= 75
                      ? 'Approaching Monthly Limit'
                      : 'Within Monthly Budget'}
                  </p>
                  <p className="tabular-nums mt-0.5 text-xs text-black/65 dark:text-white/70">
                    {formatINR(budgetStatus.remaining ?? 0)} remaining for{' '}
                    {budgetStatus.currentMonthLabel}.
                  </p>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-baseline justify-between">
                <span className="font-tech text-[10px] font-medium text-black/60 dark:text-white/60">
                  Utilization
                </span>
                <span
                  className={`font-mono tabular-nums text-xs font-semibold ${statusValueColor}`}
                >
                  {budgetStatus.percentUsed}% used
                </span>
              </div>
              <div
                className="mt-2.5 h-3.5 w-full overflow-hidden rounded-full border border-black/10 bg-black/6 dark:border-white/10 dark:bg-white/[0.06]"
                role="progressbar"
                aria-valuenow={Math.min(budgetStatus.percentUsed ?? 0, 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${progressBarClass}`}
                  style={{ width: `${progressWidth}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-black/8 pt-5 sm:grid-cols-3 dark:border-white/10">
              <div className="rounded-[1.25rem] border border-black/8 bg-black/[0.025] p-4 dark:border-white/10 dark:bg-white/[0.025]">
                <span className="font-tech text-[10px] font-medium text-black/60 dark:text-white/60">
                  Monthly Budget
                </span>
                <p className="font-display tabular-nums mt-1.5 text-lg font-bold text-[#0a0a0a] dark:text-[#ebebeb]">
                  {formatINR(budgetStatus.monthlyBudget)}
                </p>
              </div>
              <div className="rounded-[1.25rem] border border-black/8 bg-black/[0.025] p-4 dark:border-white/10 dark:bg-white/[0.025]">
                <span className="font-tech text-[10px] font-medium text-black/60 dark:text-white/60">
                  Spent This Month
                </span>
                <p className="font-display tabular-nums mt-1.5 text-lg font-bold text-[#0a0a0a] dark:text-[#ebebeb]">
                  {formatINR(budgetStatus.currentMonthSpent)}
                </p>
              </div>
              <div className="rounded-[1.25rem] border border-black/8 bg-black/[0.025] p-4 dark:border-white/10 dark:bg-white/[0.025]">
                <span className="font-tech text-[10px] font-medium text-black/60 dark:text-white/60">
                  {budgetStatus.isExceeded ? 'Over Budget By' : 'Remaining'}
                </span>
                <p
                  className={`font-display tabular-nums mt-1.5 text-lg font-bold ${statusValueColor}`}
                >
                  {formatINR(Math.abs(budgetStatus.remaining ?? 0))}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-[1.5rem] border border-dashed border-black/15 bg-black/[0.02] p-8 text-center dark:border-white/15 dark:bg-white/[0.02]">
            <p className="text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
              No monthly budget configured yet
            </p>
            <p className="tabular-nums mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-black/60 dark:text-white/60">
              You have spent {formatINR(budgetStatus?.currentMonthSpent ?? 0)} so
              far in {budgetStatus?.currentMonthLabel ?? 'this month'}. Set a budget
              target on the right to enable utilization tracking and alerts.
            </p>
          </div>
        )}
      </section>

      {/* Configure Monthly Budget Form */}
      <section className="glass-card glass-card-hover rounded-[2rem] p-6 sm:p-7 lg:col-span-5">
        <p className="font-tech text-[10px] font-medium text-emerald-700 dark:text-[#ccff00]">
          // CONFIGURATION
        </p>
        <h2 className="font-display mt-1.5 text-2xl font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
          Configure Monthly Limit
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-black/60 dark:text-white/60">
          Your budget persists in SQLite and triggers warnings if monthly expenses
          exceed the threshold.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="monthly-budget-input"
              className="font-tech block text-[10px] font-medium text-black/65 dark:text-white/65"
            >
              Monthly Budget Amount (INR)
            </label>
            <div className="relative mt-2">
              <span
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 font-mono text-sm font-semibold text-black/55 dark:text-white/55"
                aria-hidden="true"
              >
                ₹
              </span>
              <input
                id="monthly-budget-input"
                type="number"
                inputMode="decimal"
                step="1"
                min="1"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="e.g., 25000"
                aria-invalid={Boolean(validationError)}
                className={`glass-input tabular-nums block w-full rounded-xl py-3 pr-4 pl-9 font-mono text-sm font-medium text-[#0a0a0a] placeholder:text-black/40 dark:text-[#ebebeb] dark:placeholder:text-white/35 ${
                  validationError ? '!border-rose-500' : ''
                }`}
              />
            </div>
            {validationError && (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {validationError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="neon-pulse-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{budgetStatus?.monthlyBudget ? 'Update Budget' : 'Save Budget'}</span>
            </button>

            {budgetStatus?.monthlyBudget !== null && (
              <button
                type="button"
                onClick={handleClearBudget}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-700 backdrop-blur-xl transition-colors hover:bg-rose-500/20 disabled:opacity-45 dark:text-rose-300"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
