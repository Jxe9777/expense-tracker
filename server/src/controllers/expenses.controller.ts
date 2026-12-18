import type { NextFunction, Request, Response } from 'express';
import {
  createExpense,
  deleteExpense,
  getExpenseById,
  listExpenses,
  updateExpense,
} from '../services/expenses.service.js';
import {
  expenseBodySchema,
  expenseIdParamSchema,
  expenseQuerySchema,
} from '../validators/expense.validator.js';

export function listExpensesController(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const query = expenseQuerySchema.parse(req.query);
    const result = listExpenses(query);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export function getExpenseByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { id } = expenseIdParamSchema.parse(req.params);
    const expense = getExpenseById(id);
    res.status(200).json({ expense });
  } catch (err) {
    next(err);
  }
}

export function createExpenseController(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const input = expenseBodySchema.parse(req.body);
    const expense = createExpense(input);
    res.status(201).json({ expense });
  } catch (err) {
    next(err);
  }
}

export function updateExpenseController(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { id } = expenseIdParamSchema.parse(req.params);
    const input = expenseBodySchema.parse(req.body);
    const expense = updateExpense(id, input);
    res.status(200).json({ expense });
  } catch (err) {
    next(err);
  }
}

export function deleteExpenseController(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const { id } = expenseIdParamSchema.parse(req.params);
    const deleted = deleteExpense(id);
    res.status(200).json({
      message: 'Expense deleted successfully',
      id: deleted.id,
    });
  } catch (err) {
    next(err);
  }
}
