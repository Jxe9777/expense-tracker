import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string;
  description: string;
  icon: ReactNode;
  accent?: 'default' | 'teal' | 'amber' | 'rose';
  badge?: ReactNode;
  featured?: boolean;
}

const ICON_ACCENT_STYLES: Record<NonNullable<StatCardProps['accent']>, string> = {
  default:
    'bg-black/6 text-[#0a0a0a] border border-black/10 dark:bg-white/[0.06] dark:text-[#ebebeb] dark:border-white/10',
  teal: 'bg-emerald-600/12 text-emerald-800 border border-emerald-700/20 dark:bg-[#ccff00]/12 dark:text-[#ccff00] dark:border-[#ccff00]/25',
  amber:
    'bg-amber-500/12 text-amber-800 border border-amber-600/20 dark:bg-amber-400/12 dark:text-amber-300 dark:border-amber-400/25',
  rose: 'bg-rose-500/12 text-rose-700 border border-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/30',
};

export function StatCard({
  label,
  value,
  description,
  icon,
  accent = 'default',
  badge,
  featured = false,
}: StatCardProps) {
  if (featured) {
    return (
      <div className="accent-noise relative overflow-hidden rounded-[2rem] border border-black/10 bg-[#0a0a0a] p-6 text-white shadow-xl transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#ccff00]/60 dark:bg-[#ccff00] dark:text-black dark:shadow-[0_0_40px_rgba(204,255,0,0.16)]">
        <div className="relative z-10 flex items-start justify-between gap-3">
          <span className="font-tech text-[10px] font-semibold text-white/75 dark:text-black/75">
            {label}
          </span>
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ccff00] text-black dark:bg-black/12 dark:text-black"
            aria-hidden="true"
          >
            {icon}
          </div>
        </div>

        <div className="relative z-10 mt-4 flex items-baseline gap-2.5">
          <p className="font-display tabular-nums text-[1.9rem] leading-none font-bold text-white sm:text-[2.1rem] dark:text-black">
            {value}
          </p>
          {badge}
        </div>

        <p className="relative z-10 mt-2.5 text-xs font-medium text-white/70 dark:text-black/70">
          {description}
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card glass-card-hover rounded-[2rem] p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="font-tech text-[10px] font-medium text-black/60 dark:text-white/60">
          {label}
        </span>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${ICON_ACCENT_STYLES[accent]}`}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-2.5">
        <p className="font-display tabular-nums text-[1.9rem] leading-none font-semibold text-[#0a0a0a] sm:text-[2.1rem] dark:text-[#ebebeb]">
          {value}
        </p>
        {badge}
      </div>

      <p className="mt-2.5 text-xs text-black/60 dark:text-white/60">
        {description}
      </p>
    </div>
  );
}
