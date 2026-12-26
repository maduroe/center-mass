import { describe, expect, it } from "vitest";

import { addDays, daysBetween, describeAge, isValidIsoDate, localToday } from "./dates";

describe("dates", () => {
  it("validates real calendar dates", () => {
    expect(isValidIsoDate("2026-11-17")).toBe(true);
    expect(isValidIsoDate("2025-02-29")).toBe(false);
    expect(isValidIsoDate("17-11-2026")).toBe(false);
  });

  it("does calendar arithmetic across month and DST boundaries", () => {
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
    expect(daysBetween("2026-06-15", "2026-11-17")).toBe(155);
  });

  it("uses local date parts for today", () => {
    expect(localToday(new Date(2026, 10, 17, 0, 30))).toBe("2026-11-17");
  });

  it("describes ages in days", () => {
    expect(describeAge(0)).toBe("today");
    expect(describeAge(1)).toBe("yesterday");
    expect(describeAge(155)).toBe("155 days ago");
  });
});
