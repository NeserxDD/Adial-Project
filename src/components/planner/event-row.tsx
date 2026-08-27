"use client";

import { useEffect, useRef, useState } from "react";
import { useActionState } from "react";
import { deleteEvent, updateEvent, type ActionResult } from "@/lib/planner/actions";
import {
  toLocalInputValue,
  type PlannerEvent,
} from "@/lib/planner/types";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function formatTime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (d.getHours() === 0 && d.getMinutes() === 0) return "";
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

async function updateEventAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await updateEvent(formData);
  return {};
}

function EditEventForm({
  event,
  onDone,
}: {
  event: PlannerEvent;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(updateEventAction, {});
  const prevPending = useRef(false);

  useEffect(() => {
    if (prevPending.current && !pending && !state?.error) {
      onDone();
    }
    prevPending.current = pending;
  }, [pending, state, onDone]);

  const startLocal = toLocalInputValue(event.start_time);
  const startDate = startLocal.slice(0, 10);
  const startTimeRaw = startLocal.slice(11);
  const isDateOnly =
    !event.end_time && startTimeRaw === "00:00";

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-lg border border-border bg-background p-3"
    >
      <input type="hidden" name="id" value={event.id} />
      {state?.error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}
      <Input
        name="title"
        defaultValue={event.title}
        required
        aria-label="Event title"
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Starts">
          <Input
            name="start_date"
            type="date"
            defaultValue={startDate}
            required
            aria-label="Start date"
          />
          <Input
            name="start_time"
            type="time"
            defaultValue={isDateOnly ? "" : startTimeRaw}
            className="mt-2"
            aria-label="Start time (optional)"
          />
        </Field>
        <Field label="Ends">
          <Input
            name="end_date"
            type="date"
            defaultValue={event.end_time ? toLocalInputValue(event.end_time).slice(0, 10) : ""}
            aria-label="End date (optional)"
          />
          <Input
            name="end_time"
            type="time"
            defaultValue={
              event.end_time && toLocalInputValue(event.end_time).slice(11) !== "00:00"
                ? toLocalInputValue(event.end_time).slice(11)
                : ""
            }
            className="mt-2"
            aria-label="End time (optional)"
          />
        </Field>
      </div>
      <Field label="Location">
        <Input name="location" defaultValue={event.location ?? ""} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function EventRow({ event }: { event: PlannerEvent }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <EditEventForm event={event} onDone={() => setEditing(false)} />;
  }

  return (
    <div className="flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-2">
      <span
        aria-hidden
        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-foreground">{event.title}</p>
        <div className="mt-0.5 flex gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          <span>
            {formatTime(event.start_time)}
            {event.end_time ? `–${formatTime(event.end_time)}` : ""}
          </span>
          {event.location ? <span>· {event.location}</span> : null}
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        onClick={() => setEditing(true)}
        className="px-2 font-mono text-[10px] uppercase tracking-[0.12em]"
      >
        Edit
      </Button>

      <form action={deleteEvent}>
        <input type="hidden" name="id" value={event.id} />
        <Button
          type="submit"
          variant="danger"
          className="px-2 font-mono text-[10px] uppercase tracking-[0.12em]"
        >
          Delete
        </Button>
      </form>
    </div>
  );
}