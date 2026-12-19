import type { ExpenseCategory } from '../types/expense';

export const APP_NAME = 'SpendWise';
export const APP_VERSION = '1.0.0';

export interface CategoryMeta {
  label: ExpenseCategory;
  color: string;
  badgeClass: string;
  dotClass: string;
}

export const CATEGORY_META: Record<ExpenseCategory, CategoryMeta> = {
  Food: {
    label: 'Food',
    color: 'var(--sw-cat-food)',
    badgeClass:
      'bg-lime-100/90 text-lime-900 ring-lime-700/20 dark:bg-[#ccff00]/12 dark:text-[#ccff00] dark:ring-[#ccff00]/30',
    dotClass: 'bg-lime-600 dark:bg-[#ccff00]',
  },
  Travel: {
    label: 'Travel',
    color: 'var(--sw-cat-travel)',
    badgeClass:
      'bg-emerald-100/90 text-emerald-900 ring-emerald-700/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  Bills: {
    label: 'Bills',
    color: 'var(--sw-cat-bills)',
    badgeClass:
      'bg-rose-100/90 text-rose-900 ring-rose-700/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30',
    dotClass: 'bg-rose-600 dark:bg-rose-400',
  },
  Shopping: {
    label: 'Shopping',
    color: 'var(--sw-cat-shopping)',
    badgeClass:
      'bg-sky-100/90 text-sky-900 ring-sky-700/20 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/30',
    dotClass: 'bg-sky-600 dark:bg-sky-400',
  },
  Other: {
    label: 'Other',
    color: 'var(--sw-cat-other)',
    badgeClass:
      'bg-purple-100/90 text-purple-900 ring-purple-700/20 dark:bg-purple-400/15 dark:text-purple-300 dark:ring-purple-400/30',
    dotClass: 'bg-purple-600 dark:bg-purple-400',
  },
};

export const OVERVIEW_TREND_PERIODS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '6m', label: 'Last 6 months' },
  { value: '1y', label: 'Last 1 year' },
] as const;

export const ANALYTICS_PERIODS = [
  { value: 'current_month', label: 'Current Month' },
  { value: 'prev_month', label: 'Previous Month' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'ytd', label: 'Year to Date' },
  { value: 'all', label: 'All Time' },
  { value: 'custom', label: 'Custom Range' },
] as const;
