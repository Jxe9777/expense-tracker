import {
  Database,
  Download,
  Moon,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { Theme } from '../hooks/useTheme';
import { APP_NAME, APP_VERSION } from '../lib/constants';

interface SettingsPageProps {
  theme: Theme;
  onSetTheme: (theme: Theme) => void;
  totalExpensesCount: number;
  onExportAllCsv: () => void;
  onLoadDemoData: () => Promise<void>;
  onClearAllData: () => Promise<void>;
  isSeedingDemo: boolean;
}

export function SettingsPage({
  theme,
  onSetTheme,
  totalExpensesCount,
  onExportAllCsv,
  onLoadDemoData,
  onClearAllData,
  isSeedingDemo,
}: SettingsPageProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const handleConfirmClear = async () => {
    setIsClearing(true);
    try {
      await onClearAllData();
      setConfirmClear(false);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Appearance */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          Appearance
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Choose how SpendWise looks on this device. Saved locally in your browser.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSetTheme('light')}
            aria-pressed={theme === 'light'}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
              theme === 'light'
                ? 'border-teal-600 bg-teal-50/60 dark:bg-teal-950/30'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50'
            }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
              <Sun className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Light Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Default crisp daytime surface
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
              theme === 'dark'
                ? 'border-teal-600 bg-teal-50/60 dark:bg-teal-950/30'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50'
            }`}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Moon className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Dark Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Low-glare slate workspace
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Currency & Formatting */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Currency &amp; Locale
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              All amounts are formatted with <code className="rounded bg-slate-100 px-1 py-0.5 dark:bg-slate-800">en-IN</code> locale and stored cleanly in SQLite.
            </p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            INR (₹)
          </span>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          Data Management
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Export your persisted ledger to CSV or manage optional sample demo records.
        </p>

        <div className="mt-4 space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
          <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Export All Expenses
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download all {totalExpensesCount} recorded{' '}
                {totalExpensesCount === 1 ? 'expense' : 'expenses'} as an RFC 4180 CSV file.
              </p>
            </div>
            <button
              type="button"
              onClick={onExportAllCsv}
              disabled={totalExpensesCount === 0}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 pt-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Sample Demo Data (Optional)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Append 14 realistic demo expenses across categories and months to SQLite.
              </p>
            </div>
            <button
              type="button"
              onClick={onLoadDemoData}
              disabled={isSeedingDemo}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3.5 py-2 text-xs font-medium text-teal-800 hover:bg-teal-100/70 disabled:opacity-50 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSeedingDemo ? 'Loading...' : 'Load Demo Data'}</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 pt-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-rose-700 dark:text-rose-400">
                Reset Ledger Database
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Permanently remove all expenses and monthly budget settings.
              </p>
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All Data</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  disabled={isClearing}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  disabled={isClearing}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {isClearing ? 'Clearing...' : 'Confirm Reset'}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <Database className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              {APP_NAME} v{APP_VERSION}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              React + TypeScript + Tailwind CSS + Express + SQLite
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
