import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiClientError } from '../../lib/api';
import { getTodayDateString } from '../../lib/formatters';
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type ExpenseCategory,
  type ExpensePayload,
} from '../../types/expense';
import { Modal } from '../ui/Modal';

interface ExpenseFormModalProps {
  isOpen: boolean;
  editingExpense: Expense | null;
  onClose: () => void;
  onSubmit: (payload: ExpensePayload, editingId?: number) => Promise<void>;
}

interface FormErrors {
  title?: string;
  amount?: string;
  category?: string;
  date?: string;
}

function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function ExpenseFormModal({
  isOpen,
  editingExpense,
  onClose,
  onSubmit,
}: ExpenseFormModalProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [date, setDate] = useState(getTodayDateString());
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingExpense) {
      setTitle(editingExpense.title);
      setAmount(String(editingExpense.amount));
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
    } else {
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(getTodayDateString());
    }
    setFieldErrors({});
    setServerError(null);
    setIsSubmitting(false);
  }, [isOpen, editingExpense]);

  const validate = (): ExpensePayload | null => {
    const errors: FormErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      errors.title = 'Please enter an expense title.';
    } else if (trimmedTitle.length > 120) {
      errors.title = 'Title must be 120 characters or fewer.';
    }

    const parsedAmount = Number(amount.trim());
    if (!amount.trim()) {
      errors.amount = 'Please enter an amount.';
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      errors.amount = 'Amount must be a positive number greater than 0.';
    }

    if (!EXPENSE_CATEGORIES.includes(category)) {
      errors.category = 'Please choose a valid category.';
    }

    if (!date) {
      errors.date = 'Please select an expense date.';
    } else if (!isValidDateString(date)) {
      errors.date = 'Please enter a valid date (YYYY-MM-DD).';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return null;
    }

    return {
      title: trimmedTitle,
      amount: Math.round(parsedAmount * 100) / 100,
      category,
      date,
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setServerError(null);
    const payload = validate();
    if (!payload) return;

    setIsSubmitting(true);
    try {
      await onSubmit(payload, editingExpense?.id);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
        if (err.fieldErrors) {
          setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
        }
      } else {
        setServerError('Failed to save expense. Please try again.');
      }
      setIsSubmitting(false);
    }
  };

  const isEditing = editingExpense !== null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title={isEditing ? 'Edit expense' : 'Add new expense'}
      description={
        isEditing
          ? 'Update the expense details below. Changes sync immediately.'
          : 'Record a transaction in INR to update your dashboard and budgets.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="expense-title"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="expense-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (fieldErrors.title) {
                setFieldErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            placeholder="e.g., Team Lunch, Metro Pass, Electricity Bill"
            maxLength={120}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'expense-title-error' : undefined}
            className={`mt-1.5 block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
              fieldErrors.title
                ? 'border-rose-400 focus:ring-rose-500/20'
                : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20 dark:border-slate-700'
            }`}
          />
          {fieldErrors.title && (
            <p
              id="expense-title-error"
              className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expense-amount"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Amount (INR) <span className="text-rose-600">*</span>
            </label>
            <div className="relative mt-1.5">
              <span
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-medium text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              >
                ₹
              </span>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (fieldErrors.amount) {
                    setFieldErrors((prev) => ({ ...prev, amount: undefined }));
                  }
                }}
                placeholder="0.00"
                aria-invalid={Boolean(fieldErrors.amount)}
                aria-describedby={
                  fieldErrors.amount ? 'expense-amount-error' : undefined
                }
                className={`tabular-nums block w-full rounded-lg border bg-white py-2 pr-3 pl-7 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                  fieldErrors.amount
                    ? 'border-rose-400 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20 dark:border-slate-700'
                }`}
              />
            </div>
            {fieldErrors.amount && (
              <p
                id="expense-amount-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {fieldErrors.amount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-category"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Category <span className="text-rose-600">*</span>
            </label>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as ExpenseCategory);
                if (fieldErrors.category) {
                  setFieldErrors((prev) => ({ ...prev, category: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.category)}
              aria-describedby={
                fieldErrors.category ? 'expense-category-error' : undefined
              }
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                fieldErrors.category
                  ? 'border-rose-400 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20 dark:border-slate-700'
              }`}
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {fieldErrors.category && (
              <p
                id="expense-category-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {fieldErrors.category}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="expense-date"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Expense Date <span className="text-rose-600">*</span>
          </label>
          <input
            id="expense-date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (fieldErrors.date) {
                setFieldErrors((prev) => ({ ...prev, date: undefined }));
              }
            }}
            aria-invalid={Boolean(fieldErrors.date)}
            aria-describedby={fieldErrors.date ? 'expense-date-error' : undefined}
            className={`mt-1.5 block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
              fieldErrors.date
                ? 'border-rose-400 focus:ring-rose-500/20'
                : 'border-slate-200 focus:border-teal-600 focus:ring-teal-600/20 dark:border-slate-700'
            }`}
          />
          {fieldErrors.date && (
            <p
              id="expense-date-error"
              className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {fieldErrors.date}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200/80 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Expense'}
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
