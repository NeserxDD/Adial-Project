"use client";

import { useRouter } from "next/navigation";
import { DAY_LABELS, buildMonthGrid } from "@/lib/planner/calendar";
import {
  dateKey,
  monthKey,
  type PlannerEvent,
  type Task,
} from "@/lib/planner/types";

interface MonthCalendarProps {
  year: number;
  month: number;
  dayKey: string;
  occurrencesByDay: Record<string, Task[]>;
  eventsByDay: Record<string, PlannerEvent[]>;
}

export function MonthCalendar({
  year,
  month,
  dayKey,
  occurrencesByDay,
  eventsByDay,
}: MonthCalendarProps) {
  const router = useRouter();
  const grid = buildMonthGrid(year, month);
  const todayKey = dateKey(new Date());
  const monthTitle = new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const goTo = (y: number, m: number, day?: string) => {
    const params = new URLSearchParams();
    params.set("m", monthKey(y, m));
    if (day) params.set("d", day);
    router.push(`/planner?${params.toString()}`);
  };

  const today = new Date();

  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-xl tracking-tight">{monthTitle}</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => goTo(year, month - 1)}
            aria-label="Previous month"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => goTo(today.getFullYear(), today.getMonth(), todayKey)}
            className="rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => goTo(year, month + 1)}
            aria-label="Next month"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            ›
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px">
        {DAY_LABELS.map((label) => (
          <div
            key={label}
            className="py-1 text-center font-mono text-[10px] uppercase tracking-[0.15em] text-muted"
          >
            {label}
          </div>
        ))}

        {grid.flat().map((date, i) => {
          if (!date) return <div key={`pad-${i}`} />;

          const key = dateKey(date);
          const tasks = occurrencesByDay[key] ?? [];
          const events = eventsByDay[key] ?? [];
          const isToday = key === todayKey;
          const isSelected = key === dayKey;

          return (
            <button
              key={key}
              type="button"
              onClick={() => goTo(year, month, key)}
              aria-label={`${date.toLocaleDateString("en-US", { month: "long", day: "numeric" })} — ${tasks.length} tasks, ${events.length} events`}
              className={`min-h-[64px] rounded-lg px-1 pb-1 pt-1.5 text-left transition-colors hover:bg-foreground/5 ${
                isSelected ? "ring-1 ring-inset ring-accent" : ""
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  isToday
                    ? "bg-accent text-white dark:text-foreground"
                    : "text-foreground"
                }`}
              >
                {date.getDate()}
              </span>
              <div className="mt-0.5 space-y-0.5">
                {tasks.slice(0, 2).map((task) => (
                  <p
                    key={`${key}-${task.id}`}
                    className={`truncate rounded px-1 text-[11px] leading-tight ${
                      task.completed
                        ? "text-muted line-through"
                        : "bg-foreground/5 text-foreground"
                    }`}
                  >
                    {task.title}
                  </p>
                ))}
                {events.length > 0 ? (
                  <p className="truncate rounded px-1 text-[11px] leading-tight text-accent">
                    {events.length} event{events.length > 1 ? "s" : ""}
                  </p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}