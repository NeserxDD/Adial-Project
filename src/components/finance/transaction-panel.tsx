"use client";

import { useEffect, useRef } from "react";
import { useActionState } from "react";
import {
  createTransaction,
  deleteTransaction,
  type ActionResult,
} from "@/lib/finance/actions";
import { formatCurrency, formatDate, type Transaction } from "@/lib/finance/types";
import { CATEGORY_SUGGESTIONS } from "@/lib/finance/types";
import { dateKey } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

interface TransactionPanelProps {
  transactions: Transaction[];
}

export function TransactionPanel({ transactions }: TransactionPanelProps) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createTransaction,
    {}
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.error) formRef.current?.reset();
  }, [state]);

  return (
    <section className="space-y-4">
      <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        Transactions
      </h2>

      <form
        ref={formRef}
        action={formAction}
        className="space-y-3 rounded-2xl border border-border bg-background p-4"
      >
        {state.error ? (
          <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
        ) : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Amount">
            <Input name="amount" type="number" step="0.01" min="0" placeholder="0.00" required />
          </Field>
          <Field label="Type">
            <Select name="type" defaultValue="expense">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Category">
            <Input name="category" list="tx-categories" placeholder="Pick or type" />
            <datalist id="tx-categories">
              {CATEGORY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Date">
            <Input name="date" type="date" defaultValue={dateKey(new Date())} />
          </Field>
        </div>

        <Field label="Description">
          <Input name="description" placeholder="e.g. Weekly groceries" />
        </Field>

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Adding…" : "Add transaction"}
        </Button>
      </form>

      <div className="space-y-1.5">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-foreground">
                {tx.description ?? tx.category ?? "Uncategorized"}
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {tx.description ? `${tx.category ?? "Uncategorized"} · ` : ""}
                {formatDate(tx.date)}
              </p>
            </div>
            <span
              className={`font-mono text-sm ${
                tx.type === "income"
                  ? "text-accent"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {tx.type === "income" ? "+" : "−"}
              {formatCurrency(tx.amount)}
            </span>
            <form action={deleteTransaction}>
              <input type="hidden" name="id" value={tx.id} />
              <Button
                type="submit"
                variant="danger"
                className="px-2 font-mono text-[10px] uppercase tracking-[0.12em]"
              >
                Delete
              </Button>
            </form>
          </div>
        ))}
        {transactions.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted">
            No transactions this month.
          </p>
        ) : null}
      </div>
    </section>
  );
}