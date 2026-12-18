import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';
import { SCHEMA_SQL } from './schema.js';

export type SqliteDb = DatabaseSync;

let dbInstance: SqliteDb | null = null;

export function createDatabase(dbPath: string = env.databasePath): SqliteDb {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA_SQL);
  return db;
}

export function getDatabase(): SqliteDb {
  if (!dbInstance) {
    dbInstance = createDatabase(env.databasePath);
  }
  return dbInstance;
}

export function setDatabaseForTesting(db: SqliteDb): void {
  dbInstance = db;
}

export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
