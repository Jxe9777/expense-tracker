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
    color: '#D97706',
    badgeClass:
      'bg-amber-50 text-amber-800 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/60',
    dotClass: 'bg-amber-500',
  },
  Travel: {
    label: 'Travel',
    color: '#2563EB',
    badgeClass:
      'bg-blue-50 text-blue-800 ring-blue-200/80 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800/60',
    dotClass: 'bg-blue-600',
  },
  Bills: {
    label: 'Bills',
    color: '#E11D48',
    badgeClass:
      'bg-rose-50 text-rose-800 ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60',
    dotClass: 'bg-rose-600',
  },
  Shopping: {
    label: 'Shopping',
    color: '#7C3AED',
    badgeClass:
      'bg-violet-50 text-violet-800 ring-violet-200/80 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800/60',
    dotClass: 'bg-violet-600',
  },
  Other: {
    label: 'Other',
    color: '#475569',
    badgeClass:
      'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
    dotClass: 'bg-slate-500',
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
