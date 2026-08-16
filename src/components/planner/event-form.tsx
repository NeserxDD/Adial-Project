"use client";

import { useEffect, useRef } from "react";
import { useActionState } from "react";
import { createEvent, type ActionResult } from "@/lib/planner/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function EventForm({ dateKey }: { dateKey: string }) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createEvent,
    {}
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.error) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-3 rounded-2xl border border-border bg-background p-4"
    >
      <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        Add an event
      </h3>

      {state.error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}

      <Input name="title" placeholder="Event title…" required aria-label="Event title" />

      <div className="grid grid-cols-2 gap-3">
        <Field label="Starts">
          <Input
            name="start"
            type="datetime-local"
            defaultValue={`${dateKey}T09:00`}
            required
          />
        </Field>
        <Field label="Ends">
          <Input name="end" type="datetime-local" />
        </Field>
      </div>

      <Field label="Location">
        <Input name="location" placeholder="Optional" />
      </Field>

      <Button type="submit" variant="ghost" disabled={pending} className="w-full">
        {pending ? "Adding…" : "Add event"}
      </Button>
    </form>
  );
}