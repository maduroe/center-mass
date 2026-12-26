import Database from "better-sqlite3";
import { describe, expect, it } from "vitest";

import { migrate } from "./migrations";

describe("migrate", () => {
  it("upgrades a database from before migrations without losing data", () => {
    const database = new Database(":memory:");
    database.exec(`
      CREATE TABLE weight_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        measured_on TEXT NOT NULL,
        weight_kg REAL NOT NULL CHECK (weight_kg > 0),
        note TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        rolling_window_size INTEGER NOT NULL DEFAULT 7
      );
      INSERT INTO settings VALUES (1, 14);
      INSERT INTO weight_entries (measured_on, weight_kg) VALUES ('2025-03-04', 80.4);
    `);

    migrate(database);
    migrate(database);

    expect(database.prepare("SELECT * FROM settings").all()).toEqual([
      {
        id: 1,
        rolling_window_size: 14,
        goal_weight_kg: null,
        goal_start_kg: null,
      },
    ]);
    expect(
      database.prepare("SELECT measured_on, weight_kg FROM weight_entries").all(),
    ).toEqual([{ measured_on: "2025-03-04", weight_kg: 80.4 }]);
  });
});
