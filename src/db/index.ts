import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';
import * as schema from './schema';

const dbUrl = process.env.DATABASE_URL || 'file:./data/app.db';
const dbPath = dbUrl.replace(/^file:/, '');

const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const sqlite = new Database(dbPath);
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    github_issue_number INTEGER NOT NULL,
    github_issue_url TEXT NOT NULL,
    github_issue_title TEXT,
    devin_session_id TEXT,
    devin_session_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    pr_url TEXT,
    created_at INTEGER DEFAULT (unixepoch()),
    updated_at INTEGER DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL REFERENCES tasks(id),
    event_type TEXT NOT NULL,
    details TEXT,
    created_at INTEGER DEFAULT (unixepoch())
  );

`);

export const db = drizzle(sqlite, { schema });
