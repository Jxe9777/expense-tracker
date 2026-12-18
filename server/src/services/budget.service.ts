import { getDatabase } from '../db/database.js';
import type { BudgetStatus } from '../types/expense.js';
import { getCurrentMonthBounds } from './summary.service.js';

const MONTHLY_BUDGET_KEY = 'monthly_budget';

export function getBudgetStatus(now: Date = new Date()): BudgetStatus {
  const db = getDatabase();
  const bounds = getCurrentMonthBounds(now);

  const settingRow = db
    .prepare('SELECT value, updated_at FROM settings WHERE key = ?')
    .get(MONTHLY_BUDGET_KEY) as { value: string; updated_at: string } | undefined;

  const spentRow = db
    .prepare(
      'SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE date >= ? AND date <= ?',
    )
    .get(bounds.startDate, bounds.endDate) as { total: number };

  const currentMonthSpent = Math.round((spentRow.total ?? 0) * 100) / 100;
  const monthlyBudget = settingRow ? Number(settingRow.value) : null;

  if (monthlyBudget === null || !Number.isFinite(monthlyBudget) || monthlyBudget <= 0) {
    return {
      monthlyBudget: null,
      currentMonth: bounds.month,
      currentMonthLabel: bounds.label,
      currentMonthSpent,
      remaining: null,
      percentUsed: null,
      isExceeded: false,
      updatedAt: settingRow?.updated_at ?? null,
    };
  }

  const remaining = Math.round((monthlyBudget - currentMonthSpent) * 100) / 100;
  const percentUsed = Math.round((currentMonthSpent / monthlyBudget) * 1000) / 10;

  return {
    monthlyBudget,
    currentMonth: bounds.month,
    currentMonthLabel: bounds.label,
    currentMonthSpent,
    remaining,
    percentUsed,
    isExceeded: currentMonthSpent > monthlyBudget,
    updatedAt: settingRow?.updated_at ?? null,
  };
}

export function setMonthlyBudget(
  monthlyBudget: number | null,
  now: Date = new Date(),
): BudgetStatus {
  const db = getDatabase();

  if (monthlyBudget === null) {
    db.prepare('DELETE FROM settings WHERE key = ?').run(MONTHLY_BUDGET_KEY);
  } else {
    db.prepare(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    ).run(MONTHLY_BUDGET_KEY, String(monthlyBudget));
  }

  return getBudgetStatus(now);
}
