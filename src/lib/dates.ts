export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function parseDateKey(s: string): Date {
  const [y, m, day] = s.split("-").map(Number);
  return new Date(y, m - 1, day);
}

export function monthKey(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

/** Parses a `YYYY-MM` month key (1-indexed) into a 0-indexed month, or null. */
export function parseMonthKey(
  s: string
): { year: number; month: number } | null {
  const [y, m] = s.split("-").map(Number);
  if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) {
    return null;
  }
  return { year: y, month: m - 1 };
}

/** Month key `delta` months away from the 0-indexed (year, month), rolling the year. */
export function monthKeyOffset(
  year: number,
  month: number,
  delta: number
): string {
  const shifted = new Date(year, month + delta, 1);
  return monthKey(shifted.getFullYear(), shifted.getMonth());
}

export function toLocalInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}