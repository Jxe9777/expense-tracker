import { z } from 'zod';

export const budgetBodySchema = z.object({
  monthlyBudget: z.union([
    z.null(),
    z.preprocess(
      (val) => {
        if (typeof val === 'string') {
          const trimmed = val.trim();
          if (trimmed === '') return Number.NaN;
          return Number(trimmed);
        }
        return val;
      },
      z
        .number({
          required_error: 'Monthly budget is required',
          invalid_type_error: 'Monthly budget must be a valid number',
        })
        .finite('Monthly budget must be a finite number')
        .positive('Monthly budget must be greater than zero')
        .max(1000000000, 'Monthly budget exceeds maximum allowed value')
        .transform((num) => Math.round(num * 100) / 100),
    ),
  ]),
});
