import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { budgetRouter } from './routes/budget.routes.js';
import { demoRouter } from './routes/demo.routes.js';
import { expensesRouter } from './routes/expenses.routes.js';
import { healthRouter } from './routes/health.routes.js';
import { summaryRouter } from './routes/summary.routes.js';

export function createApp() {
  const app = express();

  const allowedOrigins = env.clientOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: false,
    }),
  );

  app.use(express.json({ limit: '100kb' }));

  app.use('/api/health', healthRouter);
  app.use('/api/expenses', expensesRouter);
  app.use('/api/summary', summaryRouter);
  app.use('/api/budget', budgetRouter);
  app.use('/api/demo', demoRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
