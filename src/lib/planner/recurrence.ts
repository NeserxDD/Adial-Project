export type Recurrence = "daily" | "weekly" | "monthly" | "yearly";

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Returns `date` shifted by `count` intervals of `cadence`, always computed
 * from the original `date` (so monthly recurrence keeps the original day of
 * month, clamping to the last day of the target month).
 */
export function addIntervals(date: Date, cadence: Recurrence, count: number): Date {
  const d = startOfDay(date);
  switch (cadence) {
    case "daily":
      return new Date(d.getFullYear(), d.getMonth(), d.getDate() + count);
    case "weekly":
      return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * count);
    case "monthly": {
      const lastDay = new Date(
        d.getFullYear(),
        d.getMonth() + count + 1,
        0
      ).getDate();
      return new Date(
        d.getFullYear(),
        d.getMonth() + count,
        Math.min(d.getDate(), lastDay)
      );
    }
    case "yearly": {
      const lastDay = new Date(
        d.getFullYear() + count,
        d.getMonth() + 1,
        0
      ).getDate();
      return new Date(
        d.getFullYear() + count,
        d.getMonth(),
        Math.min(d.getDate(), lastDay)
      );
    }
  }
}

export function addInterval(date: Date, cadence: Recurrence, count = 1): Date {
  return addIntervals(date, cadence, count);
}

/** First occurrence on or after `after`. Returns null if it cannot be reached. */
export function nextOccurrenceAfter(
  base: Date,
  cadence: Recurrence,
  after: Date
): Date | null {
  const b = startOfDay(base);
  const target = startOfDay(after);
  if (b >= target) return b;

  let count = 1;
  let candidate = addIntervals(b, cadence, count);
  let guard = 0;
  while (candidate < target && guard < 5000) {
    count++;
    candidate = addIntervals(b, cadence, count);
    guard++;
  }
  return candidate >= target ? candidate : null;
}

/** All occurrences (inclusive of both bounds) within [rangeStart, rangeEnd]. */
export function occurrencesInRange(
  base: Date,
  cadence: Recurrence,
  rangeStart: Date,
  rangeEnd: Date
): Date[] {
  const start = startOfDay(rangeStart);
  const end = startOfDay(rangeEnd);
  const result: Date[] = [];

  const first = nextOccurrenceAfter(base, cadence, start);
  if (!first) return result;

  let count = 0;
  let candidate = addIntervals(startOfDay(base), cadence, count);
  while (candidate < first) {
    count++;
    candidate = addIntervals(startOfDay(base), cadence, count);
  }

  let guard = 0;
  while (candidate <= end && guard < 5000) {
    result.push(candidate);
    count++;
    candidate = addIntervals(startOfDay(base), cadence, count);
    guard++;
  }
  return result;
}