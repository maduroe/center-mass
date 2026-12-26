import "server-only";

import type { Goal } from "../lib/goal";

import { database } from "./database";

export type WeightEntry = {
  id: number;
  measuredOn: string;
  weightKg: number;
  note: string;
  createdAt: string;
};

type WeightEntryRow = {
  id: number;
  measured_on: string;
  weight_kg: number;
  note: string;
  created_at: string;
};

function fromRow(row: WeightEntryRow): WeightEntry {
  return {
    id: row.id,
    measuredOn: row.measured_on,
    weightKg: row.weight_kg,
    note: row.note,
    createdAt: row.created_at,
  };
}

export function listWeightEntries(order: "asc" | "desc" = "asc"): WeightEntry[] {
  const direction = order === "desc" ? "DESC" : "ASC";
  const rows = database
    .prepare(
      `SELECT id, measured_on, weight_kg, note, created_at
       FROM weight_entries
       ORDER BY measured_on ${direction}, id ${direction}`,
    )
    .all() as WeightEntryRow[];

  return rows.map(fromRow);
}

export function createWeightEntry(input: {
  measuredOn: string;
  weightKg: number;
  note: string;
}): void {
  database
    .prepare(
      `INSERT INTO weight_entries (measured_on, weight_kg, note)
       VALUES (@measuredOn, @weightKg, @note)`,
    )
    .run(input);
}

export function countEntriesOn(measuredOn: string): number {
  const row = database
    .prepare("SELECT COUNT(*) AS count FROM weight_entries WHERE measured_on = ?")
    .get(measuredOn) as { count: number };

  return row.count;
}

/** Returns false when the entry no longer exists. */
export function updateWeightEntry(input: {
  id: number;
  measuredOn: string;
  weightKg: number;
  note: string;
}): boolean {
  const result = database
    .prepare(
      `UPDATE weight_entries
       SET measured_on = @measuredOn, weight_kg = @weightKg, note = @note
       WHERE id = @id`,
    )
    .run(input);

  return result.changes > 0;
}

/** Returns the removed entry so it can be restored, or null if it was gone. */
export function deleteWeightEntry(id: number): WeightEntry | null {
  const row = database
    .prepare(
      `DELETE FROM weight_entries WHERE id = ?
       RETURNING id, measured_on, weight_kg, note, created_at`,
    )
    .get(id) as WeightEntryRow | undefined;

  return row ? fromRow(row) : null;
}

/** Puts a deleted entry back unchanged. Restoring it twice does nothing. */
export function restoreWeightEntry(entry: WeightEntry): void {
  database
    .prepare(
      `INSERT INTO weight_entries (id, measured_on, weight_kg, note, created_at)
       VALUES (@id, @measuredOn, @weightKg, @note, @createdAt)
       ON CONFLICT (id) DO NOTHING`,
    )
    .run(entry);
}

export function getRollingWindowSize(): number {
  const row = database
    .prepare("SELECT rolling_window_size FROM settings WHERE id = 1")
    .get() as { rolling_window_size: number };

  return row.rolling_window_size;
}

export function updateRollingWindowSize(rollingWindowSize: number): void {
  database
    .prepare("UPDATE settings SET rolling_window_size = ? WHERE id = 1")
    .run(rollingWindowSize);
}

export function getGoal(): Goal | null {
  const row = database
    .prepare("SELECT goal_weight_kg, goal_start_kg FROM settings WHERE id = 1")
    .get() as { goal_weight_kg: number | null; goal_start_kg: number | null };

  return row.goal_weight_kg === null
    ? null
    : { weightKg: row.goal_weight_kg, startKg: row.goal_start_kg };
}

export function updateGoal(goal: Goal | null): void {
  database
    .prepare(
      "UPDATE settings SET goal_weight_kg = ?, goal_start_kg = ? WHERE id = 1",
    )
    .run(goal?.weightKg ?? null, goal?.startKg ?? null);
}
