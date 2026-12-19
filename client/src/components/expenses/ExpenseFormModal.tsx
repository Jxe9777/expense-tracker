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
            className="flex items-start gap-2.5 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-4 py-3 text-xs font-medium text-rose-800 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="expense-title"
            className="font-tech block text-[10px] font-medium text-black/65 dark:text-white/65"
          >
            Title <span className="text-rose-500">*</span>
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
            className={`glass-input mt-2 block w-full rounded-xl px-3.5 py-2.5 text-sm text-[#0a0a0a] placeholder:text-black/40 dark:text-[#ebebeb] dark:placeholder:text-white/35 ${
              fieldErrors.title ? '!border-rose-500' : ''
            }`}
          />
          {fieldErrors.title && (
            <p
              id="expense-title-error"
              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expense-amount"
              className="font-tech block text-[10px] font-medium text-black/65 dark:text-white/65"
            >
              Amount (INR) <span className="text-rose-500">*</span>
            </label>
            <div className="relative mt-2">
              <span
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm font-semibold text-black/55 dark:text-white/55"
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
                className={`glass-input tabular-nums block w-full rounded-xl py-2.5 pr-3.5 pl-8 font-mono text-sm text-[#0a0a0a] placeholder:text-black/40 dark:text-[#ebebeb] dark:placeholder:text-white/35 ${
                  fieldErrors.amount ? '!border-rose-500' : ''
                }`}
              />
            </div>
            {fieldErrors.amount && (
              <p
                id="expense-amount-error"
                className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {fieldErrors.amount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-category"
              className="font-tech block text-[10px] font-medium text-black/65 dark:text-white/65"
            >
              Category <span className="text-rose-500">*</span>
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
              className={`glass-input mt-2 block w-full rounded-xl px-3.5 py-2.5 text-sm text-[#0a0a0a] dark:text-[#ebebeb] ${
                fieldErrors.category ? '!border-rose-500' : ''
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
                className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {fieldErrors.category}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="expense-date"
            className="font-tech block text-[10px] font-medium text-black/65 dark:text-white/65"
          >
            Expense Date <span className="text-rose-500">*</span>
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
            className={`glass-input mt-2 block w-full rounded-xl px-3.5 py-2.5 font-mono text-xs text-[#0a0a0a] dark:text-[#ebebeb] ${
              fieldErrors.date ? '!border-rose-500' : ''
            }`}
          />
          {fieldErrors.date && (
            <p
              id="expense-date-error"
              className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {fieldErrors.date}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-black/10 pt-5 sm:flex-row sm:justify-end dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="glass-nav inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium text-[#0a0a0a] transition-colors hover:border-black/25 disabled:opacity-40 dark:text-[#ebebeb] dark:hover:border-white/25"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="neon-pulse-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm disabled:opacity-60"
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
