import { describe, expect, it } from "vitest";

import { weightEntrySchema } from "./validation";

function parseWeight(weightKg: string): number {
  return weightEntrySchema.parse({
    measuredOn: "2026-06-19",
    weightKg,
    note: "",
  }).weightKg;
}

describe("weightEntrySchema", () => {
  it("accepts a decimal point", () => {
    expect(parseWeight("80.5")).toBe(80.5);
  });

  it("accepts a decimal comma", () => {
    expect(parseWeight("80,5")).toBe(80.5);
  });

  it("rejects malformed decimal values", () => {
    expect(() => parseWeight("80,5,2")).toThrow();
  });
});

describe("measurement date", () => {
  function parseDate(measuredOn: string) {
    return weightEntrySchema.safeParse({ measuredOn, weightKg: "80", note: "" });
  }

  it("rejects dates that do not exist", () => {
    expect(parseDate("2026-02-31").success).toBe(false);
    expect(parseDate("2026-13-01").success).toBe(false);
  });

  it("rejects dates in the future", () => {
    expect(parseDate("2999-01-01").success).toBe(false);
  });

  it("accepts leap days", () => {
    expect(parseDate("2024-02-29").success).toBe(true);
  });
});
