import { describe, expect, it } from "vitest";

import { filterPointsByRange } from "./chart-range";
import type { WeightPointWithAverage } from "./rolling-average";

function point(measuredOn: string): WeightPointWithAverage {
  return {
    measuredOn,
    weightKg: 80,
    rollingAverageKg: 80,
  };
}

describe("filterPointsByRange", () => {
  const points = [
    point("2025-01-01"),
    point("2025-12-02"),
    point("2025-12-31"),
  ];

  it("anchors the range to the latest measurement", () => {
    expect(filterPointsByRange(points, "30d")).toEqual([
      point("2025-12-02"),
      point("2025-12-31"),
    ]);
  });

  it("returns all measurements for the all-time range", () => {
    expect(filterPointsByRange(points, "all")).toBe(points);
  });

  it("handles an empty series", () => {
    expect(filterPointsByRange([], "90d")).toEqual([]);
  });
});
