import { z } from 'zod';
import { EXPENSE_CATEGORIES } from '../types/expense.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidCalendarDate(value: string): boolean {
  if (!DATE_REGEX.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export const dateStringSchema = z
  .string({ required_error: 'Date is required' })
  .trim()
  .refine(isValidCalendarDate, {
    message: 'Date must be a valid calendar date in YYYY-MM-DD format',
  });

export const expenseBodySchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(120, 'Title must be 120 characters or fewer'),
  amount: z.preprocess(
    (val) => {
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if (trimmed === '') return Number.NaN;
        return Number(trimmed);
      }
      return val;
    },
    z
      .number({
        required_error: 'Amount is required',
        invalid_type_error: 'Amount must be a valid number',
      })
      .finite('Amount must be a finite number')
      .positive('Amount must be greater than zero')
      .max(1000000000, 'Amount exceeds maximum allowed value')
      .transform((num) => Math.round(num * 100) / 100),
  ),
  category: z.enum(EXPENSE_CATEGORIES, {
    required_error: 'Category is required',
    invalid_type_error: `Category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`,
  }),
  date: dateStringSchema,
});

export const expenseIdParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'Expense ID must be a valid integer' })
    .int('Expense ID must be a positive integer')
    .positive('Expense ID must be a positive integer'),
});

export const expenseQuerySchema = z
  .object({
    search: z
      .string()
      .trim()
      .max(120, 'Search query is too long')
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    category: z
      .union([z.enum(EXPENSE_CATEGORIES), z.literal('All'), z.literal('')])
      .optional()
      .transform((v) => (v && v !== 'All' ? v : undefined)),
    startDate: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine((v) => v === undefined || isValidCalendarDate(v), {
        message: 'startDate must be a valid YYYY-MM-DD date',
      }),
    endDate: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine((v) => v === undefined || isValidCalendarDate(v), {
        message: 'endDate must be a valid YYYY-MM-DD date',
      }),
    sortBy: z.enum(['date', 'amount', 'title', 'created_at']).optional().default('date'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate <= data.endDate;
      }
      return true;
    },
    {
      message: 'Start date cannot be after end date',
      path: ['startDate'],
    },
  );

export const summaryQuerySchema = z
  .object({
    period: z
      .enum([
        '7d',
        '30d',
        '90d',
        '6m',
        '1y',
        'current_month',
        'prev_month',
        'ytd',
        'all',
        'custom',
      ])
      .optional()
      .default('30d'),
    startDate: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine((v) => v === undefined || isValidCalendarDate(v), {
        message: 'startDate must be a valid YYYY-MM-DD date',
      }),
    endDate: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined))
      .refine((v) => v === undefined || isValidCalendarDate(v), {
        message: 'endDate must be a valid YYYY-MM-DD date',
      }),
  })
  .refine(
    (data) => {
      if (data.period === 'custom' && (!data.startDate || !data.endDate)) {
        return false;
      }
      return true;
    },
    {
      message: 'Custom period requires both startDate and endDate',
      path: ['period'],
    },
  )
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate <= data.endDate;
      }
      return true;
    },
    {
      message: 'Start date cannot be after end date',
      path: ['startDate'],
    },
  );
