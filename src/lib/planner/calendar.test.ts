import { describe, expect, it } from "vitest";
import { buildMonthGrid, DAY_LABELS, daysInMonth } from "./calendar";

describe("daysInMonth", () => {
  it("returns 31 for January", () => {
    expect(daysInMonth(2026, 0)).toBe(31);
  });

  it("returns 28 for non-leap February", () => {
    expect(daysInMonth(2026, 1)).toBe(28);
  });

  it("returns 29 for leap February", () => {
    expect(daysInMonth(2024, 1)).toBe(29);
  });
});

describe("buildMonthGrid", () => {
  it("starts each week on a Monday", () => {
    expect(DAY_LABELS).toEqual([
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
      "Sun",
    ]);
  });

  it("pads the first week with leading nulls", () => {
    // August 2026 starts on a Saturday (0-indexed weekday = 5)
    const grid = buildMonthGrid(2026, 7);
    expect(grid[0][0]).toBeNull();
    expect(grid[0][5]).toEqual(new Date(2026, 7, 1));
    expect(grid[0][6]).toEqual(new Date(2026, 7, 2));
  });

  it("returns 6 rows when the month needs them", () => {
    // August 2026 starts Saturday and has 31 days -> 6 weeks
    const grid = buildMonthGrid(2026, 7);
    expect(grid.length).toBe(6);
    expect(grid[5][0]).not.toBeNull();
    expect(grid[5][0]!.getDate()).toBeLessThanOrEqual(31);
  });

  it("returns 4 rows for a compact month", () => {
    // February 2021 starts Monday and has 28 days -> exactly 4 rows
    const grid = buildMonthGrid(2021, 1);
    expect(grid.length).toBe(4);
    expect(grid[3][6]).toEqual(new Date(2021, 1, 28));
  });

  it("every non-null date belongs to the requested month", () => {
    const grid = buildMonthGrid(2026, 7);
    for (const week of grid) {
      for (const day of week) {
        if (day) expect(day.getMonth()).toBe(7);
      }
    }
  });
});