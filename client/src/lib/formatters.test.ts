import { describe, expect, it } from 'vitest';
import { formatDisplayDate, formatINR, parseLocalDate } from './formatters';

describe('Formatters', () => {
  it('formats INR amounts using Indian grouping and zero states', () => {
    expect(formatINR(0)).toBe('₹0.00');
    expect(formatINR(125000.5)).toBe('₹1,25,000.50');
  });

  it('parses YYYY-MM-DD as local calendar dates without day shift', () => {
    const parsed = parseLocalDate('2026-12-01');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(1);
    expect(formatDisplayDate('2026-12-01')).toContain('2026');
  });
});
