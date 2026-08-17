import { describe, expect, it } from "vitest";
import { monthKeyOffset, parseMonthKey } from "./dates";

describe("parseMonthKey", () => {
  it("parses a 1-indexed month key into a 0-indexed month", () => {
    expect(parseMonthKey("2026-08")).toEqual({ year: 2026, month: 7 });
    expect(parseMonthKey("2026-01")).toEqual({ year: 2026, month: 0 });
    expect(parseMonthKey("2026-12")).toEqual({ year: 2026, month: 11 });
  });

  it("rejects invalid month numbers", () => {
    expect(parseMonthKey("2026-00")).toBeNull();
    expect(parseMonthKey("2026-13")).toBeNull();
  });

  it("rejects malformed input", () => {
    expect(parseMonthKey("garbage")).toBeNull();
    expect(parseMonthKey("2026")).toBeNull();
  });
});

describe("monthKeyOffset", () => {
  it("keeps the same year within it", () => {
    // month is 0-indexed: 7 = August, 6 = July
    expect(monthKeyOffset(2026, 7, 1)).toBe("2026-09");
    expect(monthKeyOffset(2026, 7, -1)).toBe("2026-07");
  });

  it("rolls the year at both boundaries", () => {
    expect(monthKeyOffset(2026, 0, -1)).toBe("2025-12");
    expect(monthKeyOffset(2026, 11, 1)).toBe("2027-01");
  });
});