"use client";

import { useEffect, useRef, useState } from "react";
import { useActionState } from "react";
import {
  deleteTask,
  toggleTask,
  updateTask,
  type ActionResult,
} from "@/lib/planner/actions";
import { RECURRENCE_LABELS, type Task } from "@/lib/planner/types";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/check-icon";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

async function updateTaskAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await updateTask(formData);
  return {};
}

function EditTaskForm({
  task,
  onDone,
}: {
  task: Task;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(updateTaskAction, {});
  const prevPending = useRef(false);

  useEffect(() => {
    if (prevPending.current && !pending && !state?.error) {
      onDone();
    }
    prevPending.current = pending;
  }, [pending, state, onDone]);

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-lg border border-border bg-background p-3"
    >
      <input type="hidden" name="id" value={task.id} />
      {state?.error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}
      <Input name="title" defaultValue={task.title} required aria-label="Task title" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Date">
          <Input name="due_date" type="date" defaultValue={task.due_date ?? ""} />
        </Field>
        <Field label="Time">
          <Input name="due_time" type="time" defaultValue={task.due_time ?? ""} />
        </Field>
      </div>
      <Field label="Repeats">
        <Select name="recurrence" defaultValue={task.recurrence ?? ""}>
          <option value="">Never</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </Select>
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

export function TaskRow({ task }: { task: Task }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <EditTaskForm task={task} onDone={() => setEditing(false)} />;
  }

  return (
    <div className="flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-2">
      <form action={toggleTask}>
        <input type="hidden" name="id" value={task.id} />
        <input type="hidden" name="completed" value={String(!task.completed)} />
        <button
          type="submit"
          aria-label={task.completed ? "Mark as not done" : "Mark as done"}
          className="mt-0.5 rounded p-0.5 transition-colors hover:text-accent"
        >
          <CheckIcon checked={task.completed} />
        </button>
      </form>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm ${
            task.completed ? "text-muted line-through" : "text-foreground"
          }`}
        >
          {task.title}
        </p>
        {task.due_time || task.recurrence ? (
          <div className="mt-0.5 flex gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {task.due_time ? (
              <span>{task.due_time.slice(0, 5)}</span>
            ) : null}
            {task.recurrence ? (
              <span className="text-accent">
                {RECURRENCE_LABELS[task.recurrence]}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <Button
        type="button"
        variant="ghost"
        onClick={() => setEditing(true)}
        className="px-2 font-mono text-[10px] uppercase tracking-[0.12em]"
      >
        Edit
      </Button>

      <form action={deleteTask}>
        <input type="hidden" name="id" value={task.id} />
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