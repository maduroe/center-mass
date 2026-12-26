import { beforeEach, describe, expect, it } from "vitest";

import { database } from "./database";
import {
  createWeightEntry,
  deleteWeightEntry,
  getGoal,
  listWeightEntries,
  restoreWeightEntry,
  updateGoal,
  updateWeightEntry,
} from "./weights";

const input = { measuredOn: "2025-03-04", weightKg: 80.4, note: "morning" };

beforeEach(() => {
  expect(database.memory).toBe(true);
  database.exec("DELETE FROM weight_entries");
});

describe("updateWeightEntry", () => {
  it("changes only the given entry", () => {
    createWeightEntry(input);
    createWeightEntry({ ...input, measuredOn: "2025-03-05" });
    const [first, second] = listWeightEntries();

    const changes = { measuredOn: "2025-03-03", weightKg: 79.6, note: "" };
    expect(updateWeightEntry({ id: first.id, ...changes })).toBe(true);
    expect(listWeightEntries()).toEqual([{ ...first, ...changes }, second]);
  });

  it("reports an entry that no longer exists", () => {
    expect(updateWeightEntry({ id: 999_999, ...input })).toBe(false);
  });
});

describe("deleting and restoring", () => {
  it("restores the exact same entry", () => {
    createWeightEntry(input);
    const [entry] = listWeightEntries();

    expect(deleteWeightEntry(entry.id)).toEqual(entry);
    expect(listWeightEntries()).toEqual([]);

    restoreWeightEntry(entry);
    restoreWeightEntry(entry);
    expect(listWeightEntries()).toEqual([entry]);
  });

  it("returns null when the entry is already gone", () => {
    expect(deleteWeightEntry(999_999)).toBeNull();
  });
});

describe("goal", () => {
  it("can be set and removed", () => {
    expect(getGoal()).toBeNull();

    updateGoal({ weightKg: 75, startKg: 77.5 });
    expect(getGoal()).toEqual({ weightKg: 75, startKg: 77.5 });

    updateGoal(null);
    expect(getGoal()).toBeNull();
  });
});
