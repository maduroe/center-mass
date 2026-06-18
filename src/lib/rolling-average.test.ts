import { describe, expect, it } from "vitest";

import { average, withRollingAverage } from "./rolling-average";

describe("average", () => {
  it("averages all values", () => {
    expect(average([82, 80, 81])).toBe(81);
  });

  it("keeps fractional results", () => {
    expect(average([80, 84, 82, 81])).toBe(81.75);
  });

  it("does not mutate its input", () => {
    const values = [3, 1, 2];

    average(values);

    expect(values).toEqual([3, 1, 2]);
  });
});

describe("withRollingAverage", () => {
  it("uses the available values until the window is full", () => {
    const points = [
      { measuredOn: "2026-01-01", weightKg: 80 },
      { measuredOn: "2026-01-02", weightKg: 82 },
      { measuredOn: "2026-01-03", weightKg: 81 },
      { measuredOn: "2026-01-04", weightKg: 85 },
    ];

    const rollingAverages = withRollingAverage(points, 3).map(
      (point) => point.rollingAverageKg,
    );

    expect(rollingAverages).toEqual([80, 81, 81, 248 / 3]);
  });

  it("rejects invalid window sizes", () => {
    expect(() => withRollingAverage([], 0)).toThrow(
      "Window size must be a positive integer.",
    );
  });
});
