import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  secondaryAction?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-black/15 bg-black/[0.015] px-6 py-10 text-center dark:border-white/15 dark:bg-white/[0.015]">
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/10 bg-white/70 text-black/60 dark:border-white/10 dark:bg-white/[0.05] dark:text-[#ccff00]"
        aria-hidden="true"
      >
        {icon}
      </div>
      <h3 className="mt-3.5 text-sm font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-black/60 dark:text-white/60">
        {description}
      </p>
      {(action || secondaryAction) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
