"use client";

import { useEffect, useRef } from "react";
import { useActionState } from "react";
import { createTask, type ActionResult } from "@/lib/planner/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function TaskForm({ dateKey }: { dateKey: string }) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createTask,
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
      {state.error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}

      <Input name="title" placeholder="Add a task…" required aria-label="Task title" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Date">
          <Input name="due_date" type="date" defaultValue={dateKey} />
        </Field>
        <Field label="Time">
          <Input name="due_time" type="time" />
        </Field>
      </div>

      <Field label="Repeats">
        <Select name="recurrence" defaultValue="">
          <option value="">Never</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </Select>
      </Field>

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Adding…" : "Add task"}
      </Button>
    </form>
  );
}