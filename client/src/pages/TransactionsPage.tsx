import { AlertCircle, Download, Plus, RefreshCw } from 'lucide-react';
import { ExpenseTable } from '../components/expenses/ExpenseTable';
import { FilterBar } from '../components/expenses/FilterBar';
import { formatINR } from '../lib/formatters';
import type { Expense, ExpenseFilters } from '../types/expense';

interface TransactionsPageProps {
  expenses: Expense[];
  filters: ExpenseFilters;
  dateRangeError: string | null;
  isLoading: boolean;
  error: string | null;
  onChangeFilters: (next: ExpenseFilters) => void;
  onResetFilters: () => void;
  onRetry: () => void;
  onOpenAdd: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
  onExportCsv: () => void;
}

export function TransactionsPage({
  expenses,
  filters,
  dateRangeError,
  isLoading,
  error,
  onChangeFilters,
  onResetFilters,
  onRetry,
  onOpenAdd,
  onEditExpense,
  onDeleteExpense,
  onExportCsv,
}: TransactionsPageProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'All' ||
    filters.startDate !== '' ||
    filters.endDate !== '';

  const filteredTotal = expenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-5">
      <FilterBar
        filters={filters}
        dateRangeError={dateRangeError}
        onChange={onChangeFilters}
        onReset={onResetFilters}
      />

      {/* Result Summary & Export Action Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-black/60 dark:text-white/60">
          <span className="tabular-nums font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
            {expenses.length} {expenses.length === 1 ? 'transaction' : 'transactions'}
          </span>
          {expenses.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Filtered total:{' '}
                <strong className="font-semibold text-emerald-800 dark:text-[#ccff00]">
                  {formatINR(filteredTotal)}
                </strong>
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={expenses.length === 0 || isLoading}
            title={
              hasActiveFilters
                ? 'Export currently filtered transactions to CSV'
                : 'Export all transactions to CSV'
            }
            className="glass-nav inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#0a0a0a] transition-colors hover:border-black/25 disabled:cursor-not-allowed disabled:opacity-35 dark:text-[#ebebeb] dark:hover:border-[#ccff00]/40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {hasActiveFilters ? 'Export Filtered CSV' : 'Export CSV'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAdd}
            className="neon-pulse-btn inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:hidden"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-[1.5rem] border border-rose-500/35 bg-rose-500/10 p-4 backdrop-blur-2xl sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            <p className="text-xs font-medium text-rose-800 dark:text-rose-200">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <ExpenseTable
        expenses={expenses}
        isLoading={isLoading}
        hasActiveFilters={hasActiveFilters}
        onEdit={onEditExpense}
        onDelete={onDeleteExpense}
        onResetFilters={onResetFilters}
        onAddFirst={onOpenAdd}
      />
    </div>
  );
}
