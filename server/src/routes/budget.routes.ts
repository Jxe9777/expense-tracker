import { Router } from 'express';
import {
  getBudgetController,
  updateBudgetController,
} from '../controllers/budget.controller.js';

export const budgetRouter = Router();

budgetRouter.get('/', getBudgetController);
budgetRouter.put('/', updateBudgetController);
