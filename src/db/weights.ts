import "server-only";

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

export function deleteWeightEntry(id: number): void {
  database.prepare("DELETE FROM weight_entries WHERE id = ?").run(id);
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
