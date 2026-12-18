import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { closeDatabase, createDatabase, setDatabaseForTesting } from '../db/database.js';
import { getSummary } from '../services/summary.service.js';

describe('Summary & Analytics Calculations', () => {
  const app = createApp();

  beforeEach(() => {
    const db = createDatabase(':memory:');
    setDatabaseForTesting(db);
  });

  afterEach(() => {
    closeDatabase();
  });

  it('returns clean zero states when database is empty', async () => {
    const res = await request(app).get('/api/summary');
    expect(res.status).toBe(200);
    expect(res.body.overall).toEqual({
      totalSpent: 0,
      transactionCount: 0,
      averageExpense: 0,
    });
    expect(res.body.currentMonth.totalSpent).toBe(0);
    expect(res.body.currentMonth.transactionCount).toBe(0);
    expect(res.body.trendSeries).toEqual([]);
    expect(res.body.recentExpenses).toEqual([]);
    expect(res.body.categoryBreakdown).toHaveLength(5);
    expect(res.body.categoryBreakdown.every((c: { total: number }) => c.total === 0)).toBe(true);
  });

  it('calculates overall, current-month (same year only), average, and category percentages accurately', async () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const currentMonthDate = `${y}-${m}-05`;
    const currentMonthDate2 = `${y}-${m}-10`;
    const sameMonthPreviousYear = `${y - 1}-${m}-08`;

    await request(app).post('/api/expenses').send({
      title: 'Groceries',
      amount: 1000,
      category: 'Food',
      date: currentMonthDate,
    });
    await request(app).post('/api/expenses').send({
      title: 'Internet Bill',
      amount: 500,
      category: 'Bills',
      date: currentMonthDate2,
    });
    await request(app).post('/api/expenses').send({
      title: 'Last Year Flight',
      amount: 2500,
      category: 'Travel',
      date: sameMonthPreviousYear,
    });

    const res = await request(app).get('/api/summary').query({ period: 'all' });
    expect(res.status).toBe(200);

    expect(res.body.overall.totalSpent).toBe(4000);
    expect(res.body.overall.transactionCount).toBe(3);
    expect(res.body.overall.averageExpense).toBe(1333.33);

    // Must exclude same month of previous year!
    expect(res.body.currentMonth.totalSpent).toBe(1500);
    expect(res.body.currentMonth.transactionCount).toBe(2);
    expect(res.body.currentMonth.averageExpense).toBe(750);

    const food = res.body.categoryBreakdown.find(
      (c: { category: string }) => c.category === 'Food',
    );
    const travel = res.body.categoryBreakdown.find(
      (c: { category: string }) => c.category === 'Travel',
    );
    const bills = res.body.categoryBreakdown.find(
      (c: { category: string }) => c.category === 'Bills',
    );

    expect(food.total).toBe(1000);
    expect(food.percentage).toBe(25);
    expect(travel.total).toBe(2500);
    expect(travel.percentage).toBe(62.5);
    expect(bills.total).toBe(500);
    expect(bills.percentage).toBe(12.5);
    expect(res.body.selectedPeriod.highestCategory.category).toBe('Travel');
  });

  it('supports custom date period and fixed reference date calculations', async () => {
    await request(app).post('/api/expenses').send({
      title: 'Snack',
      amount: 200,
      category: 'Food',
      date: '2026-11-15',
    });
    await request(app).post('/api/expenses').send({
      title: 'Train',
      amount: 800,
      category: 'Travel',
      date: '2026-12-02',
    });

    const summary = getSummary({
      period: 'prev_month',
      now: new Date(2026, 11, 18), // Dec 18, 2026
    });
    expect(summary.selectedPeriod.totalSpent).toBe(200);
    expect(summary.selectedPeriod.transactionCount).toBe(1);
    expect(summary.currentMonth.totalSpent).toBe(800);
    expect(summary.trendSeries.length).toBe(30); // November has 30 days
  });
});
