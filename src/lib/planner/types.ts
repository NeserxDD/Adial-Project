export type Recurrence = "daily" | "weekly" | "monthly" | "yearly";

export const RECURRENCE_LABELS: Record<Recurrence, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
};

export interface Task {
  id: string;
  title: string;
  due_date: string | null;
  due_time: string | null;
  recurrence: Recurrence | null;
  completed: boolean;
  created_at: string;
}

export interface PlannerEvent {
  id: string;
  title: string;
  start_time: string;
  end_time: string | null;
  location: string | null;
}

export interface Occurrence {
  task: Task;
  dateKey: string;
}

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