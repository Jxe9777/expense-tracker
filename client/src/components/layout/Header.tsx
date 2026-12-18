import { Menu, Moon, Plus, Sun } from 'lucide-react';
import type { Theme } from '../../hooks/useTheme';
import type { NavPage } from '../../types/expense';

const PAGE_META: Record<NavPage, { title: string; subtitle: string }> = {
  overview: {
    title: 'Overview',
    subtitle: 'Track daily spending, category distribution, and monthly cashflow.',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Search, filter, export, and manage every recorded expense.',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Inspect spending velocity, category share, and top expenses by period.',
  },
  budgets: {
    title: 'Budgets',
    subtitle: 'Set a monthly spending limit and monitor real-time utilization.',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage display preferences, data export, and sample demo data.',
  },
};

interface HeaderProps {
  activePage: NavPage;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenMobileNav: () => void;
  onOpenAddExpense: () => void;
}

export function Header({
  activePage,
  theme,
  onToggleTheme,
  onOpenMobileNav,
  onOpenAddExpense,
}: HeaderProps) {
  const meta = PAGE_META[activePage];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 lg:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Menu className="h-4.5 w-4.5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl dark:text-slate-50">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
            }
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAddExpense}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 active:bg-teal-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>
    </header>
  );
}
