import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string;
  description: string;
  icon: ReactNode;
  accent?: 'default' | 'teal' | 'amber' | 'rose';
  badge?: ReactNode;
}

const ICON_ACCENT_STYLES: Record<NonNullable<StatCardProps['accent']>, string> = {
  default:
    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  teal: 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300',
  amber:
    'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
};

export function StatCard({
  label,
  value,
  description,
  icon,
  accent = 'default',
  badge,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
          {label}
        </span>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${ICON_ACCENT_STYLES[accent]}`}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2.5">
        <p className="tabular-nums text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.65rem] dark:text-slate-50">
          {value}
        </p>
        {badge}
      </div>

      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </div>
  );
}
