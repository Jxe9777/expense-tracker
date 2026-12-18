import { createApp } from './app.js';
import { env } from './config/env.js';
import { closeDatabase, getDatabase } from './db/database.js';

// Initialize SQLite database and schema on startup
getDatabase();

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`SpendWise API server listening on http://localhost:${env.port}`);
  console.log(`SQLite database: ${env.databasePath}`);
});

function shutdown() {
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
