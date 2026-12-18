import type { NextFunction, Request, Response } from 'express';
import { getSummary } from '../services/summary.service.js';
import { summaryQuerySchema } from '../validators/expense.validator.js';

export function getSummaryController(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const query = summaryQuerySchema.parse(req.query);
    const summary = getSummary({
      period: query.period,
      startDate: query.startDate,
      endDate: query.endDate,
    });
    res.status(200).json(summary);
  } catch (err) {
    next(err);
  }
}
