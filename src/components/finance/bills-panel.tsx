"use client";

import { useEffect, useRef, useState } from "react";
import { useActionState } from "react";
import {
  createBill,
  deleteBill,
  payBill,
  toggleBillPaid,
  updateBill,
  type ActionResult,
} from "@/lib/finance/actions";
import {
  formatCurrency,
  formatDate,
} from "@/lib/finance/types";
import type { BillWithNextDue } from "@/lib/finance/queries";
import { RECURRENCE_LABELS } from "@/lib/planner/types";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/check-icon";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

async function updateBillAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await updateBill(formData);
  return {};
}

function EditBillForm({
  bill,
  onDone,
}: {
  bill: BillWithNextDue;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(updateBillAction, {});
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
      <input type="hidden" name="id" value={bill.id} />
      {state?.error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}
      <Input name="name" defaultValue={bill.name} required aria-label="Bill name" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Amount">
          <Input
            name="amount"
            type="number"
            step="0.01"
            min="0"
            defaultValue={bill.amount}
            required
          />
        </Field>
        <Field label="Due">
          <Input name="due_date" type="date" defaultValue={bill.due_date} required />
        </Field>
      </div>
      <Field label="Repeats">
        <Select name="recurrence" defaultValue={bill.recurrence ?? ""}>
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

function BillRow({ bill }: { bill: BillWithNextDue }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <EditBillForm bill={bill} onDone={() => setEditing(false)} />;
  }

  return (
    <div className="flex flex-wrap items-start gap-2 rounded-lg border border-border bg-background px-3 py-2">
      <form action={toggleBillPaid}>
        <input type="hidden" name="id" value={bill.id} />
        <input type="hidden" name="paid" value={String(!bill.paid)} />
        <button
          type="submit"
          aria-label={bill.paid ? "Mark as unpaid" : "Mark as paid"}
          className="mt-0.5 rounded p-0.5 transition-colors hover:text-accent"
        >
          <CheckIcon checked={bill.paid} />
        </button>
      </form>

      <div className="min-w-0 flex-1 basis-full sm:basis-auto">
        <p
          className={`truncate text-sm ${
            bill.paid ? "text-muted line-through" : "text-foreground"
          }`}
        >
          {bill.name}
        </p>
        <div className="mt-0.5 flex gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          <span className={bill.overdue ? "text-red-600 dark:text-red-400" : ""}>
            {bill.overdue ? "Overdue · " : ""}due {formatDate(bill.next_due)}
          </span>
          {bill.recurrence ? (
            <span className="text-accent">{RECURRENCE_LABELS[bill.recurrence]}</span>
          ) : null}
        </div>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <span className="font-mono text-sm text-foreground">
          {formatCurrency(bill.amount)}
        </span>

        {!bill.paid ? (
          <form action={payBill}>
            <input type="hidden" name="id" value={bill.id} />
            <Button
              type="submit"
              className="px-2 font-mono text-[10px] uppercase tracking-[0.12em]"
            >
              Pay
            </Button>
          </form>
        ) : null}

        <Button
          type="button"
          variant="ghost"
          onClick={() => setEditing(true)}
          className="px-2 font-mono text-[10px] uppercase tracking-[0.12em]"
        >
          Edit
        </Button>

        <form action={deleteBill}>
          <input type="hidden" name="id" value={bill.id} />
          <Button
            type="submit"
            variant="danger"
            className="px-2 font-mono text-[10px] uppercase tracking-[0.12em]"
          >
            Delete
          </Button>
        </form>
      </div>
    </div>
  );
}

export function BillsPanel({ bills }: { bills: BillWithNextDue[] }) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createBill,
    {}
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.error) formRef.current?.reset();
  }, [state]);

  const upcoming = bills
    .filter((b) => !b.paid)
    .sort((a, b) => a.next_due.localeCompare(b.next_due));
  const paid = bills.filter((b) => b.paid);

  return (
    <section className="space-y-4">
      <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        Bills
      </h2>

      <form
        ref={formRef}
        action={formAction}
        className="space-y-3 rounded-2xl border border-border bg-background p-4"
      >
        {state.error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
        ) : null}

        <Input name="name" placeholder="Bill name…" required aria-label="Bill name" />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Amount">
            <Input name="amount" type="number" step="0.01" min="0" placeholder="0.00" required />
          </Field>
          <Field label="Due">
            <Input name="due_date" type="date" required />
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
          {pending ? "Adding…" : "Add bill"}
        </Button>
      </form>

      <div className="space-y-1.5">
        {upcoming.map((bill) => (
          <BillRow key={bill.id} bill={bill} />
        ))}
        {paid.map((bill) => (
          <BillRow key={bill.id} bill={bill} />
        ))}
        {bills.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted">
            No bills yet.
          </p>
        ) : null}
      </div>
    </section>
  );
}