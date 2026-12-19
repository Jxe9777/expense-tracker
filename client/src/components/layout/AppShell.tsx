import type { ReactNode } from 'react';
import type { Theme } from '../../hooks/useTheme';
import type { BudgetStatus, NavPage } from '../../types/expense';
import { Header } from './Header';

const PAGE_HEADINGS: Record<
  NavPage,
  { tag: string; title: string; subtitle: string }
> = {
  overview: {
    tag: '// OVERVIEW',
    title: 'Overview',
    subtitle: 'Track daily spending, category distribution, and monthly cashflow.',
  },
  transactions: {
    tag: '// TRANSACTIONS',
    title: 'Transactions',
    subtitle: 'Search, filter, export, and manage every recorded expense.',
  },
  analytics: {
    tag: '// ANALYTICS',
    title: 'Analytics',
    subtitle: 'Inspect spending velocity, category share, and top expenses by period.',
  },
  budgets: {
    tag: '// BUDGETS',
    title: 'Budgets',
    subtitle: 'Set a monthly spending limit and monitor real-time utilization.',
  },
  settings: {
    tag: '// SETTINGS',
    title: 'Settings',
    subtitle: 'Manage display preferences, data export, and sample demo data.',
  },
};

interface AppShellProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  budgetStatus: BudgetStatus | null;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenAddExpense: () => void;
  children: ReactNode;
}

export function AppShell({
  activePage,
  onNavigate,
  budgetStatus,
  theme,
  onToggleTheme,
  onOpenAddExpense,
  children,
}: AppShellProps) {
  const heading = PAGE_HEADINGS[activePage];

  return (
    <div className="min-h-screen bg-[#e5e5e5] p-2 text-[#0a0a0a] transition-colors duration-300 sm:p-4 lg:p-6 dark:bg-black dark:text-[#ebebeb]">
      {/* Floating Shell Container */}
      <div className="relative mx-auto flex min-h-[calc(100vh-1rem)] max-w-[1600px] flex-col rounded-[1.75rem] bg-[#f5f5f3] shadow-2xl ring-1 ring-black/10 sm:min-h-[calc(100vh-2rem)] sm:rounded-[2.25rem] lg:min-h-[calc(100vh-3rem)] lg:rounded-[2.5rem] dark:bg-[#0c0c0c] dark:ring-white/10">
        {/* Clipped Decorative Layer (allows sticky header to work) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          {/* Decorative Architectural Grid */}
          <div className="bg-grid-pattern absolute inset-0" />

          {/* Decorative Noise Overlay */}
          <div className="noise-overlay absolute inset-0" />

          {/* Decorative Blurred Glow Spheres (only animated elements) */}
          <div className="float-anim absolute -top-28 -left-24 h-80 w-80 rounded-full bg-emerald-500/12 blur-[120px] sm:h-[28rem] sm:w-[28rem] dark:bg-[#ccff00]/10" />
          <div className="float-anim-delayed absolute right-[-6rem] bottom-[10%] h-80 w-80 rounded-full bg-lime-500/10 blur-[120px] sm:h-[26rem] sm:w-[26rem] dark:bg-[#10b981]/12" />
        </div>

        {/* Top Floating Glass Bar */}
        <Header
          activePage={activePage}
          onNavigate={onNavigate}
          budgetStatus={budgetStatus}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onOpenAddExpense={onOpenAddExpense}
        />

        {/* Main Workspace Content */}
        <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-10 sm:px-7 sm:pt-8 lg:px-10 lg:pb-12">
          <div className="mb-7 sm:mb-8">
            <p className="font-tech text-[11px] font-medium text-emerald-700 dark:text-[#ccff00]">
              {heading.tag}
            </p>
            <h1 className="font-display mt-2 text-[2.25rem] leading-[0.98] font-semibold text-[#0a0a0a] sm:text-[2.85rem] lg:text-[3.25rem] dark:text-[#ebebeb]">
              {heading.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-black/65 sm:text-[0.95rem] dark:text-white/60">
              {heading.subtitle}
            </p>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
