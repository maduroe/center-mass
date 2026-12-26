import { describe, expect, it } from "vitest";

import { formatChange } from "./format-weight";
import { goalProgress } from "./goal";

const today = "2026-12-26";
const losing = { goalKg: 75, startKg: 80, currentKg: 77, paceKg: -0.5, today };

describe("goalProgress", () => {
  it("estimates the arrival date from the pace", () => {
    expect(goalProgress(losing)).toEqual({
      reached: false,
      remainingKg: 2,
      estimate: { kind: "date", date: "2027-01-23" },
    });
  });

  it("works for gaining weight too", () => {
    expect(
      goalProgress({ goalKg: 70, startKg: 65, currentKg: 69, paceKg: 0.5, today }),
    ).toEqual({
      reached: false,
      remainingKg: 1,
      estimate: { kind: "date", date: "2027-01-09" },
    });
  });

  it("counts reaching or passing the goal as reached", () => {
    expect(goalProgress({ ...losing, currentKg: 75.04 })).toEqual({ reached: true });
    expect(goalProgress({ ...losing, currentKg: 74 })).toEqual({ reached: true });
    expect(
      goalProgress({ ...losing, startKg: 70, currentKg: 76 }),
    ).toEqual({ reached: true });
  });

  it("gives distance both ways when the goal is to stay put", () => {
    const steady = { ...losing, startKg: 75, paceKg: null };

    expect(goalProgress({ ...steady, currentKg: 75 })).toEqual({ reached: true });
    expect(goalProgress({ ...steady, currentKg: 74.5 })).toMatchObject({
      reached: false,
      remainingKg: 0.5,
    });
  });

  it("gives no date without a pace towards the goal", () => {
    const kind = (paceKg: number | null) => {
      const progress = goalProgress({ ...losing, paceKg });
      return progress.reached ? "reached" : progress.estimate.kind;
    };

    expect(kind(null)).toBe("unknown");
    expect(kind(0.3)).toBe("not-heading");
    expect(kind(-0.01)).toBe("not-heading");
    expect(kind(0)).toBe("not-heading");
    expect(goalProgress({ ...losing, currentKg: 95, paceKg: -0.1 })).toMatchObject({
      estimate: { kind: "distant" },
    });
  });
});

describe("formatChange", () => {
  it("signs the change and never shows a signed zero", () => {
    expect(formatChange(0.44)).toBe("+0.4 kg");
    expect(formatChange(-0.25)).toBe("−0.2 kg");
    expect(formatChange(-0.04)).toBe("0.0 kg");
  });
});
