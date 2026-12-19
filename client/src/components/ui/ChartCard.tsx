import type { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  description,
  action,
  children,
  className = '',
}: ChartCardProps) {
  return (
    <section className={`glass-card glass-card-hover rounded-[2rem] p-6 ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-xs text-black/60 dark:text-white/60">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
