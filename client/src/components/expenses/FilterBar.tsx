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
    <div className="glass-card rounded-[2rem] p-5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search by title */}
        <div className="sm:col-span-2 lg:col-span-4">
          <label
            htmlFor="filter-search"
            className="font-tech block text-[10px] font-medium text-black/60 dark:text-white/60"
          >
            Search
          </label>
          <div className="relative mt-1.5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-black/45 dark:text-white/45"
              aria-hidden="true"
            />
            <input
              id="filter-search"
              type="text"
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="Search by expense title..."
              className="glass-input block w-full rounded-xl py-2.5 pr-8 pl-10 text-sm text-[#0a0a0a] placeholder:text-black/40 dark:text-[#ebebeb] dark:placeholder:text-white/35"
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, search: '' })}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-black/50 hover:bg-black/8 hover:text-[#0a0a0a] dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white"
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
            className="font-tech block text-[10px] font-medium text-black/60 dark:text-white/60"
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
            className="glass-input mt-1.5 block w-full rounded-xl px-3 py-2.5 text-sm text-[#0a0a0a] dark:text-[#ebebeb]"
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
            className="font-tech block text-[10px] font-medium text-black/60 dark:text-white/60"
          >
            From Date
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate}
            onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
            aria-invalid={Boolean(dateRangeError)}
            className={`glass-input mt-1.5 block w-full rounded-xl px-3 py-2.5 font-mono text-xs text-[#0a0a0a] dark:text-[#ebebeb] ${
              dateRangeError ? '!border-rose-500' : ''
            }`}
          />
        </div>

        {/* End Date */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-end-date"
            className="font-tech block text-[10px] font-medium text-black/60 dark:text-white/60"
          >
            To Date
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate}
            onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
            aria-invalid={Boolean(dateRangeError)}
            className={`glass-input mt-1.5 block w-full rounded-xl px-3 py-2.5 font-mono text-xs text-[#0a0a0a] dark:text-[#ebebeb] ${
              dateRangeError ? '!border-rose-500' : ''
            }`}
          />
        </div>

        {/* Sort */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-sort"
            className="font-tech block text-[10px] font-medium text-black/60 dark:text-white/60"
          >
            Sort By
          </label>
          <select
            id="filter-sort"
            value={sortValue}
            onChange={(e) => handleSortChange(e.target.value as SortPreset)}
            className="glass-input mt-1.5 block w-full rounded-xl px-3 py-2.5 text-sm text-[#0a0a0a] dark:text-[#ebebeb]"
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
          className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400"
        >
          {dateRangeError}
        </p>
      )}

      {hasActiveFilters && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/8 pt-3.5 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-black/65 dark:text-white/65">
            <span className="font-semibold text-emerald-700 dark:text-[#ccff00]">
              Active filters:
            </span>
            {filters.search.trim() && (
              <span className="rounded-full border border-black/10 bg-black/5 px-2.5 py-0.5 dark:border-white/10 dark:bg-white/[0.06]">
                Title: &ldquo;{filters.search.trim()}&rdquo;
              </span>
            )}
            {filters.category !== 'All' && (
              <span className="rounded-full border border-black/10 bg-black/5 px-2.5 py-0.5 dark:border-white/10 dark:bg-white/[0.06]">
                Category: {filters.category}
              </span>
            )}
            {(filters.startDate || filters.endDate) && (
              <span className="rounded-full border border-black/10 bg-black/5 px-2.5 py-0.5 dark:border-white/10 dark:bg-white/[0.06]">
                Dates: {filters.startDate || '...'} to {filters.endDate || '...'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onReset}
            className="glass-nav inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-black/75 transition-colors hover:border-black/25 hover:text-[#0a0a0a] dark:text-white/75 dark:hover:border-[#ccff00]/40 dark:hover:text-[#ccff00]"
          >
            <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
