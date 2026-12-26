import { describe, expect, it } from "vitest";

import { recentWithChange } from "./recent-entries";

describe("recentWithChange", () => {
  const entries = [
    { id: 1, weightKg: 80 },
    { id: 2, weightKg: 79.5 },
    { id: 3, weightKg: 79.8 },
  ];

  it("returns the newest entries first with their change", () => {
    const recent = recentWithChange(entries, 2);

    expect(recent.map((entry) => entry.id)).toEqual([3, 2]);
    expect(recent[0].changeKg).toBeCloseTo(0.3);
    expect(recent[1].changeKg).toBeCloseTo(-0.5);
  });

  it("compares the oldest shown entry with the one before it", () => {
    expect(recentWithChange(entries, 2).at(-1)?.changeKg).toBeCloseTo(-0.5);
  });

  it("has no change for the very first entry", () => {
    expect(recentWithChange(entries, 5).at(-1)?.changeKg).toBeNull();
  });

  it("handles no entries", () => {
    expect(recentWithChange([], 5)).toEqual([]);
  });
});
