import { Moon, Plus, Sun } from 'lucide-react';
import type { Theme } from '../../hooks/useTheme';
import { APP_NAME } from '../../lib/constants';
import type { BudgetStatus, NavPage } from '../../types/expense';

interface NavItem {
  id: NavPage;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'budgets', label: 'Budgets' },
  { id: 'settings', label: 'Settings' },
];

interface HeaderProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  budgetStatus: BudgetStatus | null;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenAddExpense: () => void;
}

export function Header({
  activePage,
  onNavigate,
  budgetStatus,
  theme,
  onToggleTheme,
  onOpenAddExpense,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 rounded-t-[inherit] border-b border-black/8 bg-[#f5f5f3]/78 px-4 py-3.5 backdrop-blur-xl sm:px-7 lg:px-10 dark:border-white/10 dark:bg-[#0c0c0c]/78">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          aria-label="SpendWise"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:focus-visible:outline-[#ccff00]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0a0a0a] text-base font-bold text-[#ccff00] shadow-md transition-transform duration-200 group-hover:scale-105 dark:bg-[#ccff00] dark:text-black dark:shadow-[0_0_20px_rgba(204,255,0,0.3)]">
            <svg
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-[22px] w-[22px]"
            >
              <path
                d="M7 10V9a3 3 0 0 1 3-3h13a2 2 0 0 1 2 2v2"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="4.5"
                y="10"
                width="23"
                height="17"
                rx="4.5"
                stroke="currentColor"
                strokeWidth="2.5"
              />
              <path
                d="M27.5 16.5h-5a2.75 2.75 0 0 0 0 5.5h5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="22.5" cy="19.25" r="1.3" fill="currentColor" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold text-[#0a0a0a] sm:text-xl dark:text-[#ebebeb]">
            {APP_NAME}
          </span>
        </button>

        {/* Center: Desktop Glass Pill Navigation */}
        <nav
          aria-label="Main navigation"
          className="glass-nav hidden items-center gap-1 rounded-full p-1 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            const showAlertDot =
              item.id === 'budgets' && Boolean(budgetStatus?.isExceeded);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:focus-visible:outline-[#ccff00] ${
                  isActive
                    ? 'bg-[#0a0a0a] font-semibold text-white shadow-sm dark:bg-[#ccff00] dark:text-black dark:shadow-[0_0_20px_rgba(204,255,0,0.28)]'
                    : 'text-black/65 hover:bg-black/5 hover:text-[#0a0a0a] dark:text-white/70 dark:hover:bg-white/8 dark:hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {showAlertDot && (
                  <span
                    aria-label="Budget exceeded"
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? 'bg-rose-400 dark:bg-rose-700' : 'bg-rose-500'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: System Status Tag, Theme Toggle, Neon Pulse CTA */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-black/10 bg-white/60 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-black/75 uppercase backdrop-blur-md xl:flex dark:border-white/10 dark:bg-white/[0.04] dark:text-white/75">
            <span className="status-dot h-1.5 w-1.5 rounded-full" aria-hidden="true" />
            <span>LIVE · INR</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
            }
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
            className="glass-nav inline-flex h-10 w-10 items-center justify-center rounded-full text-black/75 transition-all duration-200 hover:border-black/25 hover:text-[#0a0a0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-white/75 dark:hover:border-[#ccff00]/40 dark:hover:text-[#ccff00] dark:focus-visible:outline-[#ccff00]"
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
            className="neon-pulse-btn inline-flex h-10 items-center gap-1.5 px-4 text-xs sm:px-5 sm:text-sm"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Horizontally Scrollable Pill Nav */}
      <nav
        aria-label="Mobile navigation"
        className="no-scrollbar mt-3 flex items-center gap-1 overflow-x-auto lg:hidden"
      >
        <div className="glass-nav inline-flex min-w-max items-center gap-1 rounded-full p-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            const showAlertDot =
              item.id === 'budgets' && Boolean(budgetStatus?.isExceeded);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-[#0a0a0a] font-semibold text-white dark:bg-[#ccff00] dark:text-black'
                    : 'text-black/65 hover:bg-black/5 hover:text-[#0a0a0a] dark:text-white/70 dark:hover:bg-white/8 dark:hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {showAlertDot && (
                  <span
                    aria-label="Budget exceeded"
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? 'bg-rose-400 dark:bg-rose-700' : 'bg-rose-500'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
