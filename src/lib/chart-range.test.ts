import { describe, expect, it } from "vitest";

import { dayTicks, filterPointsByRange, rangeDomain } from "./chart-range";
import { toDayNumber } from "./dates";

function point(measuredOn: string) {
  return { measuredOn, weightKg: 80, rollingAverageKg: 80 };
}

describe("filterPointsByRange", () => {
  const points = [
    point("2025-01-01"),
    point("2025-12-02"),
    point("2025-12-31"),
  ];

  it("anchors the range to today, not the latest measurement", () => {
    expect(filterPointsByRange(points, "30d", "2025-12-31")).toEqual([
      point("2025-12-02"),
      point("2025-12-31"),
    ]);
    expect(filterPointsByRange(points, "30d", "2026-03-01")).toEqual([]);
  });

  it("returns all measurements for the all-time range", () => {
    expect(filterPointsByRange(points, "all", "2026-03-01")).toBe(points);
  });

  it("handles an empty series", () => {
    expect(filterPointsByRange([], "90d", "2026-03-01")).toEqual([]);
  });
});

describe("rangeDomain", () => {
  it("spans the full period ending today for bounded ranges", () => {
    expect(rangeDomain([point("2025-12-20")], "30d", "2025-12-31")).toEqual([
      toDayNumber("2025-12-02"),
      toDayNumber("2025-12-31"),
    ]);
  });

  it("spans the data for all time", () => {
    expect(
      rangeDomain([point("2025-01-01"), point("2025-02-01")], "all", "2026-01-01"),
    ).toEqual([toDayNumber("2025-01-01"), toDayNumber("2025-02-01")]);
  });

  it("pads a single day so the axis has width", () => {
    const day = toDayNumber("2025-01-01");
    expect(rangeDomain([point("2025-01-01")], "all", "2026-01-01")).toEqual([
      day - 1,
      day + 1,
    ]);
  });
});

describe("dayTicks", () => {
  it("uses every day for short spans", () => {
    expect(dayTicks([10, 12])).toEqual([10, 11, 12]);
  });

  it("spreads ticks evenly over long spans", () => {
    expect(dayTicks([0, 100], 5)).toEqual([0, 25, 50, 75, 100]);
  });
});
