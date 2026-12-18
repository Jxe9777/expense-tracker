import { Pencil, Receipt, SearchX, Trash2 } from 'lucide-react';
import { formatDisplayDate, formatINR } from '../../lib/formatters';
import type { Expense } from '../../types/expense';
import { CategoryBadge } from '../ui/CategoryBadge';
import { EmptyState } from '../ui/EmptyState';
import { TableRowsSkeleton } from '../ui/LoadingSkeleton';

interface ExpenseTableProps {
  expenses: Expense[];
  isLoading: boolean;
  hasActiveFilters: boolean;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onResetFilters?: () => void;
  onAddFirst?: () => void;
}

export function ExpenseTable({
  expenses,
  isLoading,
  hasActiveFilters,
  onEdit,
  onDelete,
  onResetFilters,
  onAddFirst,
}: ExpenseTableProps) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <TableRowsSkeleton rows={6} />
      </div>
    );
  }

  if (expenses.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <EmptyState
            icon={<SearchX className="h-5 w-5" />}
            title="No matching expenses found"
            description="Try adjusting your search query, category filter, or selected date range."
            action={
              onResetFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Reset filters
                </button>
              )
            }
          />
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <EmptyState
          icon={<Receipt className="h-5 w-5" />}
          title="No expenses recorded yet"
          description="Add your first expense to start tracking daily spending and category insights."
          action={
            onAddFirst && (
              <button
                type="button"
                onClick={onAddFirst}
                className="inline-flex items-center rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-700"
              >
                Add first expense
              </button>
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200/90 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
              <th scope="col" className="px-5 py-3.5">
                Date
              </th>
              <th scope="col" className="px-5 py-3.5">
                Expense
              </th>
              <th scope="col" className="px-5 py-3.5">
                Category
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Amount
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {formatDisplayDate(expense.date)}
                </td>
                <td className="max-w-xs px-5 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                  <span className="block truncate">{expense.title}</span>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  <CategoryBadge category={expense.category} />
                </td>
                <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-right font-semibold text-slate-900 dark:text-slate-50">
                  {formatINR(expense.amount)}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(expense)}
                      title={`Edit ${expense.title}`}
                      aria-label={`Edit ${expense.title}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(expense)}
                      title={`Delete ${expense.title}`}
                      aria-label={`Delete ${expense.title}`}
                      className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-slate-200/80 md:hidden dark:divide-slate-800">
        {expenses.map((expense) => (
          <div key={expense.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {expense.title}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <CategoryBadge category={expense.category} />
                  <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {formatDisplayDate(expense.date)}
                  </span>
                </div>
              </div>
              <p className="tabular-nums shrink-0 text-sm font-semibold text-slate-900 dark:text-slate-50">
                {formatINR(expense.amount)}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/80">
              <button
                type="button"
                onClick={() => onEdit(expense)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(expense)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
