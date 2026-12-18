import { getDatabase } from '../db/database.js';
import { AppError } from '../middleware/errorHandler.js';
import type {
  CreateExpenseInput,
  Expense,
  ExpenseListQuery,
  UpdateExpenseInput,
} from '../types/expense.js';

const SORT_COLUMN_MAP: Record<NonNullable<ExpenseListQuery['sortBy']>, string> = {
  date: 'date',
  amount: 'amount',
  title: 'lower(title)',
  created_at: 'created_at',
};

export function listExpenses(query: ExpenseListQuery = {}): {
  expenses: Expense[];
  total: number;
} {
  const db = getDatabase();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.search) {
    conditions.push('lower(title) LIKE ?');
    params.push(`%${query.search.toLowerCase()}%`);
  }

  if (query.category) {
    conditions.push('category = ?');
    params.push(query.category);
  }

  if (query.startDate) {
    conditions.push('date >= ?');
    params.push(query.startDate);
  }

  if (query.endDate) {
    conditions.push('date <= ?');
    params.push(query.endDate);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sortCol = SORT_COLUMN_MAP[query.sortBy ?? 'date'];
  const sortDir = query.sortOrder === 'asc' ? 'ASC' : 'DESC';

  const sql = `
    SELECT id, title, amount, category, date, created_at
    FROM expenses
    ${whereClause}
    ORDER BY ${sortCol} ${sortDir}, id DESC
  `;

  const expenses = db.prepare(sql).all(...params) as Expense[];
  return {
    expenses,
    total: expenses.length,
  };
}

export function getExpenseById(id: number): Expense {
  const db = getDatabase();
  const expense = db
    .prepare('SELECT id, title, amount, category, date, created_at FROM expenses WHERE id = ?')
    .get(id) as Expense | undefined;

  if (!expense) {
    throw new AppError(404, `Expense with id ${id} not found`);
  }

  return expense;
}

export function createExpense(input: CreateExpenseInput): Expense {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO expenses (title, amount, category, date)
    VALUES (?, ?, ?, ?)
  `);

  const result = stmt.run(input.title, input.amount, input.category, input.date);
  const insertedId = Number(result.lastInsertRowid);
  return getExpenseById(insertedId);
}

export function updateExpense(id: number, input: UpdateExpenseInput): Expense {
  const db = getDatabase();
  // Verify existence first
  getExpenseById(id);

  db.prepare(`
    UPDATE expenses
    SET title = ?, amount = ?, category = ?, date = ?
    WHERE id = ?
  `).run(input.title, input.amount, input.category, input.date, id);

  return getExpenseById(id);
}

export function deleteExpense(id: number): { id: number } {
  const db = getDatabase();
  const existing = getExpenseById(id);

  db.prepare('DELETE FROM expenses WHERE id = ?').run(existing.id);
  return { id: existing.id };
}
