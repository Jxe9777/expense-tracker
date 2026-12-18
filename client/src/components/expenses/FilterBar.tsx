import { FilterX, Search, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  type ExpenseCategory,
  type ExpenseFilters,
} from '../../types/expense';

interface FilterBarProps {
  filters: ExpenseFilters;
  dateRangeError: string | null;
  onChange: (next: ExpenseFilters) => void;
  onReset: () => void;
}

type SortPreset =
  | 'date:desc'
  | 'date:asc'
  | 'amount:desc'
  | 'amount:asc';

export function FilterBar({
  filters,
  dateRangeError,
  onChange,
  onReset,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'All' ||
    filters.startDate !== '' ||
    filters.endDate !== '';

  const sortValue: SortPreset = `${filters.sortBy === 'amount' ? 'amount' : 'date'}:${filters.sortOrder}`;

  const handleSortChange = (preset: SortPreset) => {
    const [sortBy, sortOrder] = preset.split(':') as ['date' | 'amount', 'asc' | 'desc'];
    onChange({ ...filters, sortBy, sortOrder });
  };

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search by title */}
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="filter-search"
            className="block text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400"
          >
            Search
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="filter-search"
              type="text"
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="Search by expense title..."
              className="block w-full rounded-lg border border-slate-200 bg-white py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, search: '' })}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-category"
            className="block text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) =>
              onChange({
                ...filters,
                category: e.target.value as ExpenseCategory | 'All',
              })
            }
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="All">All categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-start-date"
            className="block text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400"
          >
            From Date
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate}
            onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
            aria-invalid={Boolean(dateRangeError)}
            className={`mt-1 block w-full rounded-lg border bg-white px-2.5 py-2 text-sm text-slate-900 focus:ring-2 focus:outline-none dark:bg-slate-950 dark:text-slate-100 ${
              dateRangeError
                ? 'border-rose-400 focus:ring-rose-500/20'
                : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20 dark:border-slate-700'
            }`}
          />
        </div>

        {/* End Date */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-end-date"
            className="block text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400"
          >
            To Date
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate}
            onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
            aria-invalid={Boolean(dateRangeError)}
            className={`mt-1 block w-full rounded-lg border bg-white px-2.5 py-2 text-sm text-slate-900 focus:ring-2 focus:outline-none dark:bg-slate-950 dark:text-slate-100 ${
              dateRangeError
                ? 'border-rose-400 focus:ring-rose-500/20'
                : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20 dark:border-slate-700'
            }`}
          />
        </div>

        {/* Sort */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-sort"
            className="block text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400"
          >
            Sort By
          </label>
          <select
            id="filter-sort"
            value={sortValue}
            onChange={(e) => handleSortChange(e.target.value as SortPreset)}
            className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="date:desc">Newest first</option>
            <option value="date:asc">Oldest first</option>
            <option value="amount:desc">Amount: High to Low</option>
            <option value="amount:asc">Amount: Low to High</option>
          </select>
        </div>
      </div>

      {dateRangeError && (
        <p
          role="alert"
          className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          {dateRangeError}
        </p>
      )}

      {hasActiveFilters && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-medium text-teal-700 dark:text-teal-400">
              Active filters:
            </span>
            {filters.search.trim() && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                Title: &ldquo;{filters.search.trim()}&rdquo;
              </span>
            )}
            {filters.category !== 'All' && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                Category: {filters.category}
              </span>
            )}
            {(filters.startDate || filters.endDate) && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                Dates: {filters.startDate || '...'} to {filters.endDate || '...'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
