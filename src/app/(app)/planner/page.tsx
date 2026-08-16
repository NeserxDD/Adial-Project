import { MonthCalendar } from "@/components/planner/month-calendar";
import { DayPanel } from "@/components/planner/day-panel";
import { getPlannerData } from "@/lib/planner/queries";
import {
  dateKey,
  type PlannerEvent,
  type Task,
} from "@/lib/planner/types";

export const metadata = { title: "Planner" };

export default async function PlannerPage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string; d?: string }>;
}) {
  const params = await searchParams;
  const now = new Date();

  const [year, month] = params.m
    ? params.m.split("-").map(Number)
    : [now.getFullYear(), now.getMonth()];

  const validMonth = Number.isInteger(year) && Number.isInteger(month) && month >= 0 && month <= 11;
  const viewYear = validMonth ? year : now.getFullYear();
  const viewMonth = validMonth ? month : now.getMonth();

  const dayKey = params.d ?? dateKey(now);

  const { occurrences, events } = await getPlannerData(
    new Date(viewYear, viewMonth, 1)
  );

  const occurrencesByDay: Record<string, Task[]> = {};
  for (const { task, dateKey: key } of occurrences) {
    (occurrencesByDay[key] ??= []).push(task);
  }

  const eventsByDay: Record<string, PlannerEvent[]> = {};
  for (const event of events) {
    const key = dateKey(new Date(event.start_time));
    (eventsByDay[key] ??= []).push(event);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Planner
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">
          Your week, at a glance
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <MonthCalendar
          year={viewYear}
          month={viewMonth}
          dayKey={dayKey}
          occurrencesByDay={occurrencesByDay}
          eventsByDay={eventsByDay}
        />
        <DayPanel
          dayKey={dayKey}
          tasks={occurrencesByDay[dayKey] ?? []}
          events={eventsByDay[dayKey] ?? []}
        />
      </div>
    </div>
  );
}