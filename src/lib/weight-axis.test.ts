import { describe, expect, it } from "vitest";

import { weightAxis, weightAxisWithGoal } from "./weight-axis";

describe("weightAxis", () => {
  it("fits a narrow range closely instead of padding a kilo each side", () => {
    const axis = weightAxis([77.2, 77.4, 77.5, 77.6, 77.8]);

    expect(axis.domain[0]).toBeCloseTo(77);
    expect(axis.domain[1]).toBeCloseTo(78);
    expect(axis.ticks).toEqual([77, 77.2, 77.4, 77.6, 77.8, 78]);
    expect(axis.decimals).toBe(1);
  });

  it("keeps at least the minimum span for a single value", () => {
    const axis = weightAxis([78.1]);

    expect(axis.domain[0]).toBeCloseTo(77.6);
    expect(axis.domain[1]).toBeCloseTo(78.6);
  });

  it("ends the axis just past the data, with ticks only inside it", () => {
    const axis = weightAxis([82, 78.4, 80]);

    expect(axis.domain[0]).toBeCloseTo(78.4 - 3.6 * 0.08);
    expect(axis.domain[1]).toBeCloseTo(82 + 3.6 * 0.08);
    expect(axis.ticks).toEqual([79, 80, 81, 82]);
    expect(axis.decimals).toBe(0);
  });

  it("always contains every value and every tick", () => {
    const values = [64.3, 71.9, 68.0];
    const { domain, ticks } = weightAxis(values);

    for (const value of [...values, ...ticks]) {
      expect(value).toBeGreaterThanOrEqual(domain[0]);
      expect(value).toBeLessThanOrEqual(domain[1]);
    }
  });
});

describe("weightAxisWithGoal", () => {
  it("makes room for a goal near the data", () => {
    const axis = weightAxisWithGoal([78, 81], 77);

    expect(axis?.domain[0]).toBeLessThan(77);
    expect(axis?.domain[1]).toBeGreaterThan(81);
  });

  it("leaves out a goal that would squeeze the data", () => {
    expect(weightAxisWithGoal([78, 81], 70)).toBeNull();
  });
});
