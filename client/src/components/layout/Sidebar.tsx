import {
  BarChart3,
  LayoutDashboard,
  ListOrdered,
  PiggyBank,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import { APP_NAME } from '../../lib/constants';
import { formatINR } from '../../lib/formatters';
import type { BudgetStatus, NavPage } from '../../types/expense';

interface NavItem {
  id: NavPage;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ListOrdered },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'budgets', label: 'Budgets', icon: PiggyBank },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  budgetStatus: BudgetStatus | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({
  activePage,
  onNavigate,
  budgetStatus,
  onCloseMobile,
  showCloseButton,
}: Omit<SidebarProps, 'mobileOpen'> & { showCloseButton?: boolean }) {
  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const budgetPercent =
    budgetStatus?.percentUsed !== null && budgetStatus?.percentUsed !== undefined
      ? Math.min(budgetStatus.percentUsed, 100)
      : 0;

  return (
    <div className="flex h-full flex-col justify-between bg-white px-3.5 py-5 dark:bg-slate-900">
      <div>
        <div className="flex items-center justify-between px-2.5 pb-6">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <Wallet className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                {APP_NAME}
              </span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Personal Finance
              </span>
            </div>
          </button>

          {showCloseButton && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav aria-label="Main navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  isActive
                    ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    isActive
                      ? 'text-teal-700 dark:text-teal-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4">
        {budgetStatus && budgetStatus.monthlyBudget !== null && (
          <button
            type="button"
            onClick={() => handleSelect('budgets')}
            className={`w-full rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              budgetStatus.isExceeded
                ? 'border-rose-200 bg-rose-50/70 hover:bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/30 dark:hover:bg-rose-950/50'
                : 'border-slate-200/90 bg-slate-50/80 hover:bg-slate-100/80 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Monthly Budget
              </span>
              <span
                className={`tabular-nums font-semibold ${
                  budgetStatus.isExceeded
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-teal-700 dark:text-teal-400'
                }`}
              >
                {budgetStatus.percentUsed}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className={`h-full rounded-full transition-all ${
                  budgetStatus.isExceeded ? 'bg-rose-600' : 'bg-teal-600'
                }`}
                style={{ width: `${budgetPercent}%` }}
              />
            </div>
            <p className="tabular-nums mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {formatINR(budgetStatus.currentMonthSpent)} of{' '}
              {formatINR(budgetStatus.monthlyBudget)}
            </p>
          </button>
        )}

        <div className="flex items-center justify-between rounded-lg border border-slate-200/70 px-3 py-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>Currency</span>
          <span className="font-medium text-slate-700 dark:text-slate-200">
            INR (₹)
          </span>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  activePage,
  onNavigate,
  budgetStatus,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-slate-200/90 lg:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            activePage={activePage}
            onNavigate={onNavigate}
            budgetStatus={budgetStatus}
            onCloseMobile={onCloseMobile}
          />
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[82vw] border-r border-slate-200 shadow-xl dark:border-slate-800">
            <SidebarContent
              activePage={activePage}
              onNavigate={onNavigate}
              budgetStatus={budgetStatus}
              onCloseMobile={onCloseMobile}
              showCloseButton
            />
          </div>
        </div>
      )}
    </>
  );
}
