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
          <div className="flex items-start gap-3 rounded-[1.5rem] border border-rose-500/30 bg-rose-500/10 p-4">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold text-[#0a0a0a] dark:text-[#ebebeb]">
                Are you sure you want to delete this expense?
              </p>
              <div className="mt-2.5 rounded-xl border border-rose-500/25 bg-white/65 px-3.5 py-2.5 dark:bg-black/35">
                <p className="truncate font-medium text-[#0a0a0a] dark:text-[#ebebeb]">
                  {expense.title}
                </p>
                <p className="font-mono tabular-nums mt-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                  {formatINR(expense.amount)} · {expense.category} · {expense.date}
                </p>
              </div>
            </div>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:text-rose-200"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isDeleting}
              className="glass-nav inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium text-[#0a0a0a] transition-colors hover:border-black/25 disabled:opacity-40 dark:text-[#ebebeb] dark:hover:border-white/25"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-500/40 bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:opacity-60"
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
