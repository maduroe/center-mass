import "server-only";

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const databasePath =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "center-mass.db");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const globalForDatabase = globalThis as unknown as {
  centerMassDatabase?: Database.Database;
};

export const database =
  globalForDatabase.centerMassDatabase ?? new Database(databasePath);

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.centerMassDatabase = database;
}

database.pragma("busy_timeout = 5000");
database.pragma("journal_mode = WAL");
database.pragma("foreign_keys = ON");

database.exec(`
  CREATE TABLE IF NOT EXISTS weight_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    measured_on TEXT NOT NULL,
    weight_kg REAL NOT NULL CHECK (weight_kg > 0),
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS weight_entries_measured_on_idx
    ON weight_entries (measured_on);

  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    rolling_window_size INTEGER NOT NULL DEFAULT 7
      CHECK (rolling_window_size BETWEEN 1 AND 365)
  );

  INSERT OR IGNORE INTO settings (id, rolling_window_size) VALUES (1, 7);
`);
