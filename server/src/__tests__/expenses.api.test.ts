import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { closeDatabase, createDatabase, setDatabaseForTesting } from '../db/database.js';

describe('Expenses API', () => {
  const app = createApp();

  beforeEach(() => {
    const db = createDatabase(':memory:');
    setDatabaseForTesting(db);
  });

  afterEach(() => {
    closeDatabase();
  });

  it('GET /api/health returns connected status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('creates, retrieves, updates, and deletes an expense', async () => {
    const createRes = await request(app).post('/api/expenses').send({
      title: 'Team Lunch',
      amount: 1250.5,
      category: 'Food',
      date: '2026-12-10',
    });

    expect(createRes.status).toBe(201);
    expect(createRes.body.expense).toMatchObject({
      title: 'Team Lunch',
      amount: 1250.5,
      category: 'Food',
      date: '2026-12-10',
    });
    const id = createRes.body.expense.id;

    const getOneRes = await request(app).get(`/api/expenses/${id}`);
    expect(getOneRes.status).toBe(200);
    expect(getOneRes.body.expense.title).toBe('Team Lunch');

    const updateRes = await request(app).put(`/api/expenses/${id}`).send({
      title: 'Team Lunch & Coffee',
      amount: 1490,
      category: 'Food',
      date: '2026-12-11',
    });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.expense.title).toBe('Team Lunch & Coffee');
    expect(updateRes.body.expense.amount).toBe(1490);
    expect(updateRes.body.expense.date).toBe('2026-12-11');

    const deleteRes = await request(app).delete(`/api/expenses/${id}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.id).toBe(id);

    const afterDeleteRes = await request(app).get(`/api/expenses/${id}`);
    expect(afterDeleteRes.status).toBe(404);
  });

  it('rejects invalid expense inputs with 400 status codes', async () => {
    const emptyTitle = await request(app).post('/api/expenses').send({
      title: '   ',
      amount: 100,
      category: 'Food',
      date: '2026-12-10',
    });
    expect(emptyTitle.status).toBe(400);

    const zeroAmount = await request(app).post('/api/expenses').send({
      title: 'Zero item',
      amount: 0,
      category: 'Food',
      date: '2026-12-10',
    });
    expect(zeroAmount.status).toBe(400);

    const negativeAmount = await request(app).post('/api/expenses').send({
      title: 'Negative item',
      amount: -50,
      category: 'Food',
      date: '2026-12-10',
    });
    expect(negativeAmount.status).toBe(400);

    const nonNumericAmount = await request(app).post('/api/expenses').send({
      title: 'NaN item',
      amount: 'abc',
      category: 'Food',
      date: '2026-12-10',
    });
    expect(nonNumericAmount.status).toBe(400);

    const invalidCategory = await request(app).post('/api/expenses').send({
      title: 'Bad category',
      amount: 100,
      category: 'Entertainment',
      date: '2026-12-10',
    });
    expect(invalidCategory.status).toBe(400);

    const invalidCalendarDate = await request(app).post('/api/expenses').send({
      title: 'Bad date',
      amount: 100,
      category: 'Food',
      date: '2026-02-30',
    });
    expect(invalidCalendarDate.status).toBe(400);
  });

  it('returns 404 for missing expense IDs and 400 for invalid IDs', async () => {
    const missingGet = await request(app).get('/api/expenses/99999');
    expect(missingGet.status).toBe(404);

    const missingPut = await request(app).put('/api/expenses/99999').send({
      title: 'Ghost',
      amount: 50,
      category: 'Other',
      date: '2026-12-10',
    });
    expect(missingPut.status).toBe(404);

    const missingDelete = await request(app).delete('/api/expenses/99999');
    expect(missingDelete.status).toBe(404);

    const badId = await request(app).get('/api/expenses/not-a-number');
    expect(badId.status).toBe(400);
  });

  it('supports case-insensitive search, category filter, boundary date range, and combined filters', async () => {
    const seed = [
      { title: 'Metro Card Recharge', amount: 500, category: 'Travel', date: '2026-12-01' },
      { title: 'Coffee at Third Wave', amount: 350, category: 'Food', date: '2026-12-05' },
      { title: 'Flight Ticket to Delhi', amount: 4500, category: 'Travel', date: '2026-12-10' },
      { title: 'Coffee Beans Pack', amount: 650, category: 'Food', date: '2026-12-15' },
      { title: 'Electricity Bill', amount: 2200, category: 'Bills', date: '2026-12-20' },
    ];

    for (const item of seed) {
      await request(app).post('/api/expenses').send(item);
    }

    // Search case-insensitive partial match
    const searchRes = await request(app).get('/api/expenses').query({ search: 'COFFEE' });
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.total).toBe(2);

    // Category filter
    const travelRes = await request(app).get('/api/expenses').query({ category: 'Travel' });
    expect(travelRes.status).toBe(200);
    expect(travelRes.body.total).toBe(2);

    // Date range inclusive on boundaries
    const dateRangeRes = await request(app)
      .get('/api/expenses')
      .query({ startDate: '2026-12-05', endDate: '2026-12-15' });
    expect(dateRangeRes.status).toBe(200);
    expect(dateRangeRes.body.total).toBe(3);

    // Combined search + category + date range
    const combinedRes = await request(app).get('/api/expenses').query({
      search: 'coffee',
      category: 'Food',
      startDate: '2026-12-05',
      endDate: '2026-12-10',
    });
    expect(combinedRes.status).toBe(200);
    expect(combinedRes.body.total).toBe(1);
    expect(combinedRes.body.expenses[0].title).toBe('Coffee at Third Wave');

    // Invalid date range startDate > endDate
    const invalidRange = await request(app)
      .get('/api/expenses')
      .query({ startDate: '2026-12-20', endDate: '2026-12-10' });
    expect(invalidRange.status).toBe(400);

    // Sort by amount asc
    const sortedRes = await request(app)
      .get('/api/expenses')
      .query({ sortBy: 'amount', sortOrder: 'asc' });
    expect(sortedRes.status).toBe(200);
    expect(sortedRes.body.expenses[0].amount).toBe(350);
    expect(sortedRes.body.expenses[4].amount).toBe(4500);
  });

  it('persists expenses on disk across database close and reopen', async () => {
    closeDatabase();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spendwise-test-'));
    const dbPath = path.join(tmpDir, 'persist.db');

    try {
      const db1 = createDatabase(dbPath);
      setDatabaseForTesting(db1);

      const postRes = await request(app).post('/api/expenses').send({
        title: 'Persisted Dinner',
        amount: 980,
        category: 'Food',
        date: '2026-12-18',
      });
      expect(postRes.status).toBe(201);
      closeDatabase();

      const db2 = createDatabase(dbPath);
      setDatabaseForTesting(db2);
      const listRes = await request(app).get('/api/expenses');
      expect(listRes.status).toBe(200);
      expect(listRes.body.total).toBe(1);
      expect(listRes.body.expenses[0].title).toBe('Persisted Dinner');
    } finally {
      closeDatabase();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
