import { Router } from 'express';
import { clearAllExpensesAndBudget, seedDemoExpenses } from '../db/seed.js';

export const demoRouter = Router();

demoRouter.post('/seed', (_req, res, next) => {
  try {
    const result = seedDemoExpenses();
    res.status(201).json({
      message: 'Sample demo expenses loaded',
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

demoRouter.delete('/clear', (_req, res, next) => {
  try {
    clearAllExpensesAndBudget();
    res.status(200).json({
      message: 'All expenses and budget settings cleared',
    });
  } catch (err) {
    next(err);
  }
});
