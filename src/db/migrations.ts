import type Database from "better-sqlite3";

// Applied in order, once each. SQLite's user_version counts how many have
// run. Only ever add to the end: released migrations must not change.
const migrations = [
  // Databases from before migrations existed already have these tables, so
  // this first step has to be safe to run on them.
  `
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
  `,
  `
    ALTER TABLE settings ADD COLUMN goal_weight_kg REAL
      CHECK (goal_weight_kg > 0);
    ALTER TABLE settings ADD COLUMN goal_start_kg REAL;
  `,
];

export function migrate(database: Database.Database): void {
  const run = database.transaction(() => {
    const applied = database.pragma("user_version", { simple: true }) as number;

    for (const migration of migrations.slice(applied)) {
      database.exec(migration);
    }

    if (applied < migrations.length) {
      database.pragma(`user_version = ${migrations.length}`);
    }
  });

  // Take the write lock first, so two processes starting together (as during
  // a build) cannot both apply the same step.
  run.immediate();
}
