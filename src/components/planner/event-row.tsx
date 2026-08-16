"use client";

import { useState } from "react";
import { deleteEvent, updateEvent } from "@/lib/planner/actions";
import {
  toLocalInputValue,
  type PlannerEvent,
} from "@/lib/planner/types";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function formatTime(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function EditEventForm({
  event,
  onDone,
}: {
  event: PlannerEvent;
  onDone: () => void;
}) {
  return (
    <form
      action={updateEvent}
      className="space-y-3 rounded-lg border border-border bg-background p-3"
    >
      <input type="hidden" name="id" value={event.id} />
      <Input
        name="title"
        defaultValue={event.title}
        required
        aria-label="Event title"
      />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Starts">
          <Input
            name="start"
            type="datetime-local"
            defaultValue={toLocalInputValue(event.start_time)}
            required
          />
        </Field>
        <Field label="Ends">
          <Input
            name="end"
            type="datetime-local"
            defaultValue={event.end_time ? toLocalInputValue(event.end_time) : ""}
          />
        </Field>
      </div>
      <Field label="Location">
        <Input name="location" defaultValue={event.location ?? ""} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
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