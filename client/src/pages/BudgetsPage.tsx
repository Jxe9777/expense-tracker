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

  const progressWidth =
    budgetStatus?.percentUsed !== null && budgetStatus?.percentUsed !== undefined
      ? Math.min(budgetStatus.percentUsed, 100)
      : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Current Month Utilization */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              {budgetStatus?.currentMonthLabel ?? 'Current Month'} Budget Status
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Real-time spending tracked against your persisted SQLite monthly target
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
            <PiggyBank className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        {isLoading && !budgetStatus ? (
          <div className="mt-6 h-32 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        ) : budgetStatus && budgetStatus.monthlyBudget !== null ? (
          <div className="mt-6 space-y-5">
            {budgetStatus.isExceeded ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/80 p-4 dark:border-rose-900/70 dark:bg-rose-950/40"
              >
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                    Budget Exceeded
                  </p>
                  <p className="tabular-nums mt-0.5 text-xs text-rose-700 dark:text-rose-300">
                    You have spent {formatINR(Math.abs(budgetStatus.remaining ?? 0))} over
                    your {formatINR(budgetStatus.monthlyBudget)} monthly budget.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl border border-teal-200/80 bg-teal-50/60 p-4 dark:border-teal-900/60 dark:bg-teal-950/30">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-teal-900 dark:text-teal-200">
                    Within Monthly Budget
                  </p>
                  <p className="tabular-nums mt-0.5 text-xs text-teal-700 dark:text-teal-300">
                    {formatINR(budgetStatus.remaining ?? 0)} remaining for{' '}
                    {budgetStatus.currentMonthLabel}.
                  </p>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-baseline justify-between text-xs font-medium">
                <span className="text-slate-600 dark:text-slate-400">
                  Utilization
                </span>
                <span
                  className={`tabular-nums font-semibold ${
                    budgetStatus.isExceeded
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-teal-700 dark:text-teal-400'
                  }`}
                >
                  {budgetStatus.percentUsed}% used
                </span>
              </div>
              <div
                className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                role="progressbar"
                aria-valuenow={Math.min(budgetStatus.percentUsed ?? 0, 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full transition-all ${
                    budgetStatus.isExceeded ? 'bg-rose-600' : 'bg-teal-600'
                  }`}
                  style={{ width: `${progressWidth}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3 dark:border-slate-800">
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400">
                  Monthly Budget
                </span>
                <p className="tabular-nums mt-1 text-base font-semibold text-slate-900 dark:text-slate-50">
                  {formatINR(budgetStatus.monthlyBudget)}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400">
                  Spent This Month
                </span>
                <p className="tabular-nums mt-1 text-base font-semibold text-slate-900 dark:text-slate-50">
                  {formatINR(budgetStatus.currentMonthSpent)}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400">
                  {budgetStatus.isExceeded ? 'Over Budget By' : 'Remaining'}
                </span>
                <p
                  className={`tabular-nums mt-1 text-base font-semibold ${
                    budgetStatus.isExceeded
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-teal-700 dark:text-teal-400'
                  }`}
                >
                  {formatINR(Math.abs(budgetStatus.remaining ?? 0))}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No monthly budget configured yet
            </p>
            <p className="tabular-nums mt-1 text-xs text-slate-500 dark:text-slate-400">
              You have spent {formatINR(budgetStatus?.currentMonthSpent ?? 0)} so
              far in {budgetStatus?.currentMonthLabel ?? 'this month'}. Set a budget
              target on the right to enable utilization tracking and alerts.
            </p>
          </div>
        )}
      </section>

      {/* Configure Monthly Budget Form */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          Configure Monthly Limit
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Your budget persists in SQLite and triggers warnings if monthly expenses
          exceed the threshold.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="monthly-budget-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Monthly Budget Amount (INR)
            </label>
            <div className="relative mt-1.5">
              <span
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-medium text-slate-500 dark:text-slate-400"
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
                className={`tabular-nums block w-full rounded-lg border bg-white py-2 pr-3 pl-7 text-sm text-slate-900 focus:ring-2 focus:outline-none dark:bg-slate-950 dark:text-slate-100 ${
                  validationError
                    ? 'border-rose-400 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20 dark:border-slate-700'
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

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-700 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{budgetStatus?.monthlyBudget ? 'Update Budget' : 'Save Budget'}</span>
            </button>

            {budgetStatus?.monthlyBudget !== null && (
              <button
                type="button"
                onClick={handleClearBudget}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-rose-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-rose-400"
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
