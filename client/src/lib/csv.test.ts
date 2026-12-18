import { describe, expect, it } from 'vitest';
import { buildExpensesCsv, escapeCsvField } from './csv';
import type { Expense } from '../types/expense';

describe('CSV export utilities', () => {
  it('escapes commas, double quotes, and line breaks per RFC 4180', () => {
    expect(escapeCsvField('Simple Title')).toBe('Simple Title');
    expect(escapeCsvField('Lunch, Snacks')).toBe('"Lunch, Snacks"');
    expect(escapeCsvField('Coffee "Special"')).toBe('"Coffee ""Special"""');
    expect(escapeCsvField('Line1\nLine2')).toBe('"Line1\nLine2"');
  });

  it('builds CSV with headers and formatted rows', () => {
    const expenses: Expense[] = [
      {
        id: 1,
        title: 'Dinner, "Bistro"',
        amount: 1250.5,
        category: 'Food',
        date: '2026-12-18',
        created_at: '2026-12-18 10:00:00',
      },
      {
        id: 2,
        title: 'Metro Pass',
        amount: 600,
        category: 'Travel',
        date: '2026-12-17',
        created_at: '2026-12-17 09:00:00',
      },
    ];

    const csv = buildExpensesCsv(expenses);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('Title,Amount,Category,Date');
    expect(lines[1]).toBe('"Dinner, ""Bistro""",1250.50,Food,2026-12-18');
    expect(lines[2]).toBe('Metro Pass,600.00,Travel,2026-12-17');
  });
});
