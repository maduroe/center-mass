import "server-only";

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

import { migrate } from "./migrations";

// `next build` loads this module in several workers at once, which can fail
// with "database is locked" on a new file. Every page renders on request, so
// the build never needs real data.
const isBuild = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;
const databasePath = isBuild
  ? ":memory:"
  : (process.env.DATABASE_PATH ??
    path.join(process.cwd(), "data", "center-mass.db"));

if (!isBuild) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
}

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

migrate(database);
