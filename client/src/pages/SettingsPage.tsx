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
      <section className="glass-card glass-card-hover rounded-[2rem] p-6">
        <p className="font-tech text-[10px] font-medium text-emerald-700 dark:text-[#ccff00]">
          // THEME
        </p>
        <h2 className="font-display mt-1 text-xl font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
          Appearance
        </h2>
        <p className="mt-1 text-xs text-black/60 dark:text-white/60">
          Choose how SpendWise looks on this device. Saved locally in your browser.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSetTheme('light')}
            aria-pressed={theme === 'light'}
            className={`flex items-center gap-3.5 rounded-[1.5rem] border p-4 text-left backdrop-blur-xl transition-all ${
              theme === 'light'
                ? 'border-[#0a0a0a] bg-white shadow-md dark:border-[#ccff00]/60 dark:bg-[#ccff00]/10'
                : 'border-black/10 bg-white/40 hover:border-black/25 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/25'
            }`}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                theme === 'light'
                  ? 'bg-[#0a0a0a] text-[#ccff00]'
                  : 'bg-black/8 text-black/70 dark:bg-white/[0.08] dark:text-white/75'
              }`}
            >
              <Sun className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                Light Theme
              </p>
              <p className="text-xs text-black/60 dark:text-white/60">
                High-contrast alabaster surface
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`flex items-center gap-3.5 rounded-[1.5rem] border p-4 text-left backdrop-blur-xl transition-all ${
              theme === 'dark'
                ? 'border-[#0a0a0a] bg-black/5 shadow-md dark:border-[#ccff00] dark:bg-[#ccff00]/10 dark:shadow-[0_0_24px_rgba(204,255,0,0.12)]'
                : 'border-black/10 bg-white/40 hover:border-black/25 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/25'
            }`}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                theme === 'dark'
                  ? 'bg-[#ccff00] text-black'
                  : 'bg-black/8 text-black/70 dark:bg-white/[0.08] dark:text-white/75'
              }`}
            >
              <Moon className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                Dark Theme
              </p>
              <p className="text-xs text-black/60 dark:text-white/60">
                Obsidian &amp; Lime glass workspace
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Currency & Formatting */}
      <section className="glass-card glass-card-hover rounded-[2rem] p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
              Currency &amp; Locale
            </h2>
            <p className="mt-1 text-xs text-black/60 dark:text-white/60">
              All amounts are formatted with{' '}
              <code className="rounded-md border border-black/10 bg-black/5 px-1.5 py-0.5 font-mono text-[11px] dark:border-white/10 dark:bg-white/[0.07]">
                en-IN
              </code>{' '}
              locale and stored cleanly in SQLite.
            </p>
          </div>
          <span className="font-mono shrink-0 rounded-full border border-emerald-700/25 bg-emerald-600/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-emerald-900 dark:border-[#ccff00]/35 dark:bg-[#ccff00]/12 dark:text-[#ccff00]">
            INR (₹)
          </span>
        </div>
      </section>

      {/* Data Management */}
      <section className="glass-card glass-card-hover rounded-[2rem] p-6">
        <h2 className="font-display text-xl font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
          Data Management
        </h2>
        <p className="mt-1 text-xs text-black/60 dark:text-white/60">
          Export your persisted ledger to CSV or manage optional sample demo records.
        </p>

        <div className="mt-5 divide-y divide-black/8 dark:divide-white/8">
          <div className="flex flex-col justify-between gap-3 py-4 first:pt-1 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                Export All Expenses
              </p>
              <p className="mt-0.5 text-xs text-black/60 dark:text-white/60">
                Download all {totalExpensesCount} recorded{' '}
                {totalExpensesCount === 1 ? 'expense' : 'expenses'} as an RFC 4180 CSV file.
              </p>
            </div>
            <button
              type="button"
              onClick={onExportAllCsv}
              disabled={totalExpensesCount === 0}
              className="glass-nav inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#0a0a0a] transition-colors hover:border-black/25 disabled:cursor-not-allowed disabled:opacity-35 dark:text-[#ebebeb] dark:hover:border-[#ccff00]/40"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                Sample Demo Data (Optional)
              </p>
              <p className="mt-0.5 text-xs text-black/60 dark:text-white/60">
                Append 14 realistic demo expenses across categories and months to SQLite.
              </p>
            </div>
            <button
              type="button"
              onClick={onLoadDemoData}
              disabled={isSeedingDemo}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-700/30 bg-emerald-600/12 px-4 py-2 text-xs font-semibold text-emerald-900 backdrop-blur-xl transition-colors hover:bg-emerald-600/20 disabled:opacity-50 dark:border-[#ccff00]/35 dark:bg-[#ccff00]/12 dark:text-[#ccff00] dark:hover:bg-[#ccff00]/20"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isSeedingDemo ? 'Loading...' : 'Load Demo Data'}</span>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 py-4 last:pb-1 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                Reset Ledger Database
              </p>
              <p className="mt-0.5 text-xs text-black/60 dark:text-white/60">
                Permanently remove all expenses and monthly budget settings.
              </p>
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/12 px-4 py-2 text-xs font-semibold text-rose-700 backdrop-blur-xl transition-colors hover:bg-rose-500/22 dark:text-rose-300"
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
                  className="glass-nav rounded-full px-3.5 py-1.5 text-xs font-semibold text-black/75 dark:text-white/75"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  disabled={isClearing}
                  className="rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
                >
                  {isClearing ? 'Clearing...' : 'Confirm Reset'}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About / Version Card */}
      <section className="glass-card rounded-[2rem] p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-black/10 bg-black/5 text-[#0a0a0a] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#ccff00]">
            <Database className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-mono text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
              {APP_NAME} v{APP_VERSION}
            </h2>
            <p className="text-xs text-black/60 dark:text-white/60">
              React + TypeScript + Tailwind CSS + Express + SQLite
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
