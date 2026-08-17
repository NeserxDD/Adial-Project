import { requireUser } from "@/lib/supabase/user";
import { occurrencesInRange } from "./recurrence";
import {
  dateKey,
  parseDateKey,
  type Occurrence,
  type PlannerEvent,
} from "./types";

export async function getTaskOccurrences(month: Date): Promise<Occurrence[]> {
  const { supabase } = await requireUser();

  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .order("due_time", { ascending: true, nullsFirst: true });

  if (error) throw error;

  const occurrences: Occurrence[] = [];
  for (const task of tasks ?? []) {
    if (!task.due_date) continue;
    const base = parseDateKey(task.due_date);
    if (task.recurrence) {
      for (const date of occurrencesInRange(
        base,
        task.recurrence,
        monthStart,
        monthEnd
      )) {
        occurrences.push({ task, dateKey: dateKey(date) });
      }
    } else if (base >= monthStart && base < monthEnd) {
      occurrences.push({ task, dateKey: task.due_date });
    }
  }

  return occurrences.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

export async function getEventsForMonth(month: Date): Promise<PlannerEvent[]> {
  const { supabase } = await requireUser();

  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 1);

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .gte("start_time", monthStart.toISOString())
    .lt("start_time", monthEnd.toISOString())
    .order("start_time");

  if (error) throw error;

  return (data ?? []) as PlannerEvent[];
}

export async function getTaskOccurrencesForDate(date: Date): Promise<Occurrence[]> {
  const { supabase } = await requireUser();

  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const { data: tasks, error } = await supabase.from("tasks").select("*");

  if (error) throw error;

  const occurrences: Occurrence[] = [];
  for (const task of tasks ?? []) {
    if (!task.due_date) continue;
    const base = parseDateKey(task.due_date);
    if (task.recurrence) {
      const due = occurrencesInRange(base, task.recurrence, start, start);
      if (due.length > 0) {
        occurrences.push({ task, dateKey: dateKey(due[0]) });
      }
    } else if (base.getTime() === start.getTime()) {
      occurrences.push({ task, dateKey: task.due_date });
    }
  }

  return occurrences.sort(
    (a, b) =>
      (a.task.due_time ?? "99").localeCompare(b.task.due_time ?? "99") ||
      a.task.title.localeCompare(b.task.title)
  );
}

export async function getEventsForDate(date: Date): Promise<PlannerEvent[]> {
  const { supabase } = await requireUser();

  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .gte("start_time", start.toISOString())
    .lt("start_time", end.toISOString())
    .order("start_time");

  if (error) throw error;

  return (data ?? []) as PlannerEvent[];
}

export interface PlannerData {
  occurrences: Occurrence[];
  events: PlannerEvent[];
}

export async function getPlannerData(month: Date): Promise<PlannerData> {
  const [occurrences, events] = await Promise.all([
    getTaskOccurrences(month),
    getEventsForMonth(month),
  ]);
  return { occurrences, events };
}