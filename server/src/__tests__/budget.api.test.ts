import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { closeDatabase, createDatabase, setDatabaseForTesting } from '../db/database.js';

describe('Monthly Budget API', () => {
  const app = createApp();

  beforeEach(() => {
    const db = createDatabase(':memory:');
    setDatabaseForTesting(db);
  });

  afterEach(() => {
    closeDatabase();
  });

  it('sets, reads, detects exceeded budget, and clears monthly budget', async () => {
    const initial = await request(app).get('/api/budget');
    expect(initial.status).toBe(200);
    expect(initial.body.monthlyBudget).toBeNull();
    expect(initial.body.isExceeded).toBe(false);

    const invalid = await request(app).put('/api/budget').send({ monthlyBudget: -500 });
    expect(invalid.status).toBe(400);

    const setRes = await request(app).put('/api/budget').send({ monthlyBudget: 5000 });
    expect(setRes.status).toBe(200);
    expect(setRes.body.monthlyBudget).toBe(5000);
    expect(setRes.body.remaining).toBe(5000);
    expect(setRes.body.isExceeded).toBe(false);

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    await request(app).post('/api/expenses').send({
      title: 'Laptop Repair',
      amount: 6500,
      category: 'Other',
      date: todayStr,
    });

    const exceededRes = await request(app).get('/api/budget');
    expect(exceededRes.status).toBe(200);
    expect(exceededRes.body.currentMonthSpent).toBe(6500);
    expect(exceededRes.body.remaining).toBe(-1500);
    expect(exceededRes.body.percentUsed).toBe(130);
    expect(exceededRes.body.isExceeded).toBe(true);

    const clearRes = await request(app).put('/api/budget').send({ monthlyBudget: null });
    expect(clearRes.status).toBe(200);
    expect(clearRes.body.monthlyBudget).toBeNull();
  });
});
