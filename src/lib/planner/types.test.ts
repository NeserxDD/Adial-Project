import { describe, expect, it } from "vitest";
import { monthKeyOffset } from "./types";

describe("monthKeyOffset", () => {
  it("keeps the same year within it", () => {
    // month is 0-indexed: 7 = August, 6 = July
    expect(monthKeyOffset(2026, 7, 1)).toBe("2026-09");
    expect(monthKeyOffset(2026, 7, -1)).toBe("2026-07");
  });

  it("rolls back from January to December of the previous year", () => {
    expect(monthKeyOffset(2026, 0, -1)).toBe("2025-12");
  });

  it("rolls forward from December to January of the next year", () => {
    expect(monthKeyOffset(2026, 11, 1)).toBe("2027-01");
  });
});