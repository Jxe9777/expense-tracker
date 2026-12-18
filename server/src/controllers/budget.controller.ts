import type { NextFunction, Request, Response } from 'express';
import { getBudgetStatus, setMonthlyBudget } from '../services/budget.service.js';
import { budgetBodySchema } from '../validators/budget.validator.js';

export function getBudgetController(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const status = getBudgetStatus();
    res.status(200).json(status);
  } catch (err) {
    next(err);
  }
}

export function updateBudgetController(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { monthlyBudget } = budgetBodySchema.parse(req.body);
    const status = setMonthlyBudget(monthlyBudget);
    res.status(200).json(status);
  } catch (err) {
    next(err);
  }
}
