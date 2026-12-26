import { describe, expect, it } from "vitest";

import { addDays } from "./dates";
import { weeklyChange, weeklyPace } from "./trend";

const today = "2026-12-26";

function point(daysAgo: number, weightKg: number) {
  return { measuredOn: addDays(today, -daysAgo), weightKg };
}

describe("weeklyChange", () => {
  it("compares the last 7 days with the 7 before", () => {
    const points = [
      point(14, 99), // outside both weeks
      point(13, 81),
      point(7, 80),
      point(6, 80),
      point(0, 79),
    ];

    expect(weeklyChange(points, today)).toBeCloseTo(-1);
  });

  it("needs two days of weigh-ins in each week", () => {
    expect(weeklyChange([point(8, 80), point(7, 80), point(0, 79)], today)).toBeNull();
    expect(weeklyChange([point(7, 80), point(1, 79), point(0, 79)], today)).toBeNull();
    expect(weeklyChange([], today)).toBeNull();
  });
});

describe("weeklyPace", () => {
  it("finds the slope per week, even with missed days", () => {
    const points = [27, 20, 15, 8, 3, 0].map((daysAgo) =>
      point(daysAgo, 80 + daysAgo * 0.05),
    );

    expect(weeklyPace(points, today)).toBeCloseTo(-0.35);
  });

  it("ignores weigh-ins older than four weeks", () => {
    const recent = [21, 14, 7, 0].map((daysAgo) => point(daysAgo, 80));

    expect(weeklyPace([point(28, 120), ...recent], today)).toBeCloseTo(0);
  });

  it("is unknown with too few weigh-ins or too short a period", () => {
    expect(weeklyPace([point(27, 80), point(14, 80), point(0, 79)], today)).toBeNull();
    expect(
      weeklyPace([5, 4, 3, 2, 1, 0].map((day) => point(day, 80)), today),
    ).toBeNull();
    expect(weeklyPace([], today)).toBeNull();
  });
});
