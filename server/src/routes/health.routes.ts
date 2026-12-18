import { Router } from 'express';
import { getDatabase } from '../db/database.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  try {
    const db = getDatabase();
    db.prepare('SELECT 1 AS ok').get();
    res.status(200).json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});
