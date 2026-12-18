import { AlertTriangle, Loader2 } from 'lucide-react';
import { formatINR } from '../../lib/formatters';
import type { Expense } from '../../types/expense';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  expense: Expense | null;
  isDeleting: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  expense,
  isDeleting,
  errorMessage,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal
      isOpen={expense !== null}
      onClose={isDeleting ? () => {} : onCancel}
      title="Delete expense"
      description="This action permanently removes the record from your ledger."
      maxWidthClass="max-w-md"
    >
      {expense && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-rose-200/80 bg-rose-50/70 p-3.5 dark:border-rose-900/60 dark:bg-rose-950/30">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Are you sure you want to delete this expense?
              </p>
              <div className="mt-2 rounded-lg border border-rose-200/60 bg-white/80 px-3 py-2 dark:border-rose-900/40 dark:bg-slate-900/70">
                <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                  {expense.title}
                </p>
                <p className="tabular-nums mt-0.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  {formatINR(expense.amount)} · {expense.category} · {expense.date}
                </p>
              </div>
            </div>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isDeleting}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:opacity-60"
            >
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
