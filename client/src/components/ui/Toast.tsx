import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../../hooks/useToast';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES = {
  success: {
    container:
      'border-emerald-600/30 dark:border-[#ccff00]/35 text-[#0a0a0a] dark:text-[#ebebeb]',
    icon: (
      <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-[#ccff00]" />
    ),
  },
  error: {
    container:
      'border-rose-500/35 text-[#0a0a0a] dark:text-[#ebebeb]',
    icon: <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />,
  },
  info: {
    container:
      'border-black/15 dark:border-white/15 text-[#0a0a0a] dark:text-[#ebebeb]',
    icon: <Info className="h-4 w-4 text-sky-600 dark:text-sky-400" />,
  },
};

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 pl-4 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const style = VARIANT_STYLES[toast.variant];
        return (
          <div
            key={toast.id}
            role="status"
            className={`glass-modal pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-2xl ${style.container}`}
          >
            <div className="mt-0.5 shrink-0" aria-hidden="true">
              {style.icon}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-black/60 dark:text-white/60">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-full p-1 text-black/45 transition-colors hover:bg-black/8 hover:text-[#0a0a0a] dark:text-white/45 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
