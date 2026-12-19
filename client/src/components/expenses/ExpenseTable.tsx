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
      <div className="glass-card rounded-[2rem] p-6">
        <TableRowsSkeleton rows={6} />
      </div>
    );
  }

  if (expenses.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="glass-card rounded-[2rem] p-6">
          <EmptyState
            icon={<SearchX className="h-5 w-5" />}
            title="No matching expenses found"
            description="Try adjusting your search query, category filter, or selected date range."
            action={
              onResetFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="glass-nav inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold text-[#0a0a0a] transition-colors hover:border-black/25 dark:text-[#ebebeb] dark:hover:border-[#ccff00]/40"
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
      <div className="glass-card rounded-[2rem] p-6">
        <EmptyState
          icon={<Receipt className="h-5 w-5" />}
          title="No expenses recorded yet"
          description="Add your first expense to start tracking daily spending and category insights."
          action={
            onAddFirst && (
              <button
                type="button"
                onClick={onAddFirst}
                className="neon-pulse-btn inline-flex items-center px-4 py-2 text-xs"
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
    <div className="glass-card overflow-hidden rounded-[2rem]">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="font-tech border-b border-black/8 bg-black/[0.025] text-[10px] font-semibold text-black/60 dark:border-white/10 dark:bg-white/[0.025] dark:text-white/60">
              <th scope="col" className="px-6 py-4">
                Date
              </th>
              <th scope="col" className="px-6 py-4">
                Expense
              </th>
              <th scope="col" className="px-6 py-4">
                Category
              </th>
              <th scope="col" className="px-6 py-4 text-right">
                Amount
              </th>
              <th scope="col" className="px-6 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/7 dark:divide-white/8">
            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
              >
                <td className="font-mono tabular-nums whitespace-nowrap px-6 py-4 text-xs text-black/60 dark:text-white/60">
                  {formatDisplayDate(expense.date)}
                </td>
                <td className="max-w-xs px-6 py-4 font-medium text-[#0a0a0a] dark:text-[#ebebeb]">
                  <span className="block truncate">{expense.title}</span>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <CategoryBadge category={expense.category} />
                </td>
                <td className="tabular-nums whitespace-nowrap px-6 py-4 text-right font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                  {formatINR(expense.amount)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(expense)}
                      title={`Edit ${expense.title}`}
                      aria-label={`Edit ${expense.title}`}
                      className="rounded-full p-2 text-black/55 transition-colors hover:bg-black/6 hover:text-[#0a0a0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-[#ccff00] dark:focus-visible:outline-[#ccff00]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(expense)}
                      title={`Delete ${expense.title}`}
                      aria-label={`Delete ${expense.title}`}
                      className="rounded-full p-2 text-black/55 transition-colors hover:bg-rose-500/15 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 dark:text-white/55 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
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
      <div className="divide-y divide-black/8 md:hidden dark:divide-white/8">
        {expenses.map((expense) => (
          <div key={expense.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                  {expense.title}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <CategoryBadge category={expense.category} />
                  <span className="font-mono tabular-nums text-[11px] text-black/55 dark:text-white/55">
                    {formatDisplayDate(expense.date)}
                  </span>
                </div>
              </div>
              <p className="tabular-nums shrink-0 text-sm font-bold text-[#0a0a0a] dark:text-[#ebebeb]">
                {formatINR(expense.amount)}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-end gap-2 border-t border-black/7 pt-2.5 dark:border-white/8">
              <button
                type="button"
                onClick={() => onEdit(expense)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-black/70 hover:bg-black/6 hover:text-[#0a0a0a] dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-[#ccff00]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(expense)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/20"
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
