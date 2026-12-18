import type { Expense } from '../types/expense';
import { getTodayDateString } from './formatters';

export function escapeCsvField(value: string | number): string {
  const raw = String(value);
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function buildExpensesCsv(expenses: Expense[]): string {
  const header = ['Title', 'Amount', 'Category', 'Date'].join(',');
  const rows = expenses.map((item) =>
    [
      escapeCsvField(item.title),
      escapeCsvField(item.amount.toFixed(2)),
      escapeCsvField(item.category),
      escapeCsvField(item.date),
    ].join(','),
  );
  return [header, ...rows].join('\r\n');
}

export function downloadExpensesCsv(
  expenses: Expense[],
  filename = `expenses-${getTodayDateString()}.csv`,
): void {
  const csv = buildExpensesCsv(expenses);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.setAttribute('download', filename);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
