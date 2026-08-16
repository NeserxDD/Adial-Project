"use client";

import { parseDateKey, type PlannerEvent, type Task } from "@/lib/planner/types";
import { TaskForm } from "./task-form";
import { TaskRow } from "./task-row";
import { EventForm } from "./event-form";
import { EventRow } from "./event-row";

interface DayPanelProps {
  dayKey: string;
  tasks: Task[];
  events: PlannerEvent[];
}

export function DayPanel({ dayKey, tasks, events }: DayPanelProps) {
  const heading = parseDateKey(dayKey).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl tracking-tight">{heading}</h2>

      <TaskForm dateKey={dayKey} />

      <div className="space-y-1.5">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} />
        ))}
        {tasks.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-sm text-muted">
            Nothing planned for this day.
          </p>
        ) : null}
      </div>

      <EventForm dateKey={dayKey} />

      <div className="space-y-1.5">
        {events.map((event) => (
          <EventRow key={event.id} event={event} />
        ))}
        {events.length === 0 ? (
          <p className="px-1 text-xs text-muted">No events this day.</p>
        ) : null}
      </div>
    </div>
  );
}