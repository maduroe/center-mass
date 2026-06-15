import { describe, expect, it } from "vitest";

import { median, withRollingMedian } from "./rolling-median";

describe("median", () => {
  it("returns the middle value for an odd-sized set", () => {
    expect(median([82, 80, 81])).toBe(81);
  });

  it("averages the middle values for an even-sized set", () => {
    expect(median([80, 84, 82, 81])).toBe(81.5);
  });

  it("does not mutate its input", () => {
    const values = [3, 1, 2];

    median(values);

    expect(values).toEqual([3, 1, 2]);
  });
});

describe("withRollingMedian", () => {
  it("uses the available values until the window is full", () => {
    const points = [
      { measuredOn: "2026-01-01", weightKg: 80 },
      { measuredOn: "2026-01-02", weightKg: 82 },
      { measuredOn: "2026-01-03", weightKg: 81 },
      { measuredOn: "2026-01-04", weightKg: 85 },
    ];

    expect(withRollingMedian(points, 3).map((point) => point.rollingMedianKg)).toEqual([
      80,
      81,
      81,
      82,
    ]);
  });

  it("rejects invalid window sizes", () => {
    expect(() => withRollingMedian([], 0)).toThrow(
      "Window size must be a positive integer.",
    );
  });
});
