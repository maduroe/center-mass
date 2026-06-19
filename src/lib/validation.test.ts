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
