import { getDatabase } from './database.js';
import type { CreateExpenseInput } from '../types/expense.js';
import { addDays, formatLocalDate } from '../services/summary.service.js';

export function buildDemoExpenses(now: Date = new Date()): CreateExpenseInput[] {
  const d = (offsetDays: number) => formatLocalDate(addDays(now, -offsetDays));
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);
  const prevMonth = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;

  return [
    { title: 'Whole Foods & Fresh Produce', amount: 1840.5, category: 'Food', date: d(0) },
    { title: 'Metro Commute Card Top-up', amount: 650, category: 'Travel', date: d(1) },
    { title: 'Fiber Broadband Monthly Bill', amount: 1178.82, category: 'Bills', date: d(2) },
    { title: 'Specialty Coffee & Croissant', amount: 420, category: 'Food', date: d(3) },
    { title: 'Ergonomic Desk Lamp', amount: 2499, category: 'Shopping', date: d(4) },
    { title: 'Uber Airport Transfer', amount: 945, category: 'Travel', date: d(6) },
    { title: 'Electricity Utility Bill', amount: 2890, category: 'Bills', date: d(8) },
    { title: 'Team Lunch at Bistro', amount: 1560, category: 'Food', date: d(10) },
    { title: 'Running Socks & Water Bottle', amount: 1190, category: 'Shopping', date: d(12) },
    { title: 'Pharmacy & Wellness Supplies', amount: 580, category: 'Other', date: d(15) },
    { title: 'Cloud Storage Annual Renewal', amount: 1300, category: 'Bills', date: `${currentMonth}-03` },
    { title: 'Weekend Train Ticket', amount: 1420, category: 'Travel', date: `${prevMonth}-22` },
    { title: 'Organic Grocery Basket', amount: 2150, category: 'Food', date: `${prevMonth}-14` },
    { title: 'Mechanical Keyboard Keycaps', amount: 1899, category: 'Shopping', date: `${prevMonth}-08` },
  ];
}

export function seedDemoExpenses(now: Date = new Date()): { inserted: number } {
  const db = getDatabase();
  const demoItems = buildDemoExpenses(now);
  const insert = db.prepare(
    'INSERT INTO expenses (title, amount, category, date) VALUES (?, ?, ?, ?)',
  );

  db.exec('BEGIN');
  try {
    for (const item of demoItems) {
      insert.run(item.title, item.amount, item.category, item.date);
    }
    db.exec('COMMIT');
    return { inserted: demoItems.length };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function clearAllExpensesAndBudget(): void {
  const db = getDatabase();
  db.exec('DELETE FROM expenses; DELETE FROM settings;');
}
