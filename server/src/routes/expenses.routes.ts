import { Router } from 'express';
import {
  createExpenseController,
  deleteExpenseController,
  getExpenseByIdController,
  listExpensesController,
  updateExpenseController,
} from '../controllers/expenses.controller.js';

export const expensesRouter = Router();

expensesRouter.get('/', listExpensesController);
expensesRouter.get('/:id', getExpenseByIdController);
expensesRouter.post('/', createExpenseController);
expensesRouter.put('/:id', updateExpenseController);
expensesRouter.delete('/:id', deleteExpenseController);
