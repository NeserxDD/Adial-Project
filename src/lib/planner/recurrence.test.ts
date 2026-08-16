import { describe, expect, it } from "vitest";
import {
  addInterval,
  nextOccurrenceAfter,
  occurrencesInRange,
} from "./recurrence";

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day);

describe("addInterval", () => {
  it("adds days", () => {
    expect(addInterval(d(2026, 1, 31), "daily")).toEqual(d(2026, 2, 1));
  });

  it("adds weeks", () => {
    expect(addInterval(d(2026, 3, 1), "weekly", 2)).toEqual(d(2026, 3, 15));
  });

  it("adds months, clamping to the last day of the target month", () => {
    expect(addInterval(d(2026, 1, 31), "monthly")).toEqual(d(2026, 2, 28));
  });

  it("adds years, clamping Feb 29 to Feb 28", () => {
    expect(addInterval(d(2024, 2, 29), "yearly")).toEqual(d(2025, 2, 28));
  });
});

describe("nextOccurrenceAfter", () => {
  it("returns the base date when it is not before the reference", () => {
    expect(nextOccurrenceAfter(d(2026, 8, 20), "weekly", d(2026, 8, 19))).toEqual(
      d(2026, 8, 20)
    );
  });

  it("returns the base date when it equals the reference", () => {
    expect(nextOccurrenceAfter(d(2026, 8, 19), "weekly", d(2026, 8, 19))).toEqual(
      d(2026, 8, 19)
    );
  });

  it("advances weekly past the reference", () => {
    expect(
      nextOccurrenceAfter(d(2026, 8, 1), "weekly", d(2026, 8, 19))
    ).toEqual(d(2026, 8, 22));
  });

  it("advances daily past the reference", () => {
    expect(
      nextOccurrenceAfter(d(2026, 8, 1), "daily", d(2026, 8, 19))
    ).toEqual(d(2026, 8, 19));
  });

  it("advances monthly", () => {
    expect(
      nextOccurrenceAfter(d(2026, 1, 15), "monthly", d(2026, 8, 19))
    ).toEqual(d(2026, 9, 15));
  });

  it("advances yearly", () => {
    expect(
      nextOccurrenceAfter(d(2024, 3, 10), "yearly", d(2026, 8, 19))
    ).toEqual(d(2027, 3, 10));
  });

  it("preserves end-of-month when advancing monthly", () => {
    expect(
      nextOccurrenceAfter(d(2026, 1, 31), "monthly", d(2026, 8, 19))
    ).toEqual(d(2026, 8, 31));
  });
});

describe("occurrencesInRange", () => {
  it("returns every daily occurrence in the range", () => {
    const result = occurrencesInRange(
      d(2026, 8, 1),
      "daily",
      d(2026, 8, 1),
      d(2026, 8, 3)
    );
    expect(result).toEqual([d(2026, 8, 1), d(2026, 8, 2), d(2026, 8, 3)]);
  });

  it("is bounded by the range for weekly", () => {
    // Base Jan 1 2026 (Thursday); Thursdays in August are 6, 13, 20, 27
    const result = occurrencesInRange(
      d(2026, 1, 1),
      "weekly",
      d(2026, 8, 1),
      d(2026, 8, 31)
    );
    expect(result).toEqual([
      d(2026, 8, 6),
      d(2026, 8, 13),
      d(2026, 8, 20),
      d(2026, 8, 27),
    ]);
  });

  it("excludes occurrences before the range start and past the end", () => {
    const result = occurrencesInRange(
      d(2026, 1, 1),
      "monthly",
      d(2026, 8, 1),
      d(2026, 8, 31)
    );
    expect(result).toEqual([d(2026, 8, 1)]);
  });

  it("returns an empty array when no occurrence falls in the range", () => {
    expect(
      occurrencesInRange(d(2026, 1, 1), "yearly", d(2026, 8, 1), d(2026, 8, 31))
    ).toEqual([]);
  });
});