"use client";

import { useState } from "react";
import { useActionState } from "react";
import {
  createItem,
  deleteItem,
  deleteList,
  renameList,
  saveAsTemplate,
  toggleItem,
  type ActionResult,
} from "@/lib/lists/actions";
import {
  CATEGORY_SUGGESTIONS,
  type List,
  type ListItem,
} from "@/lib/lists/types";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={`h-4 w-4 ${checked ? "text-accent" : "text-muted"}`}
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" />
      {checked ? <path d="m8.5 12 2.5 2.5 4.5-5" /> : null}
    </svg>
  );
}

function ItemRow({ item }: { item: ListItem }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-2">
      <form action={toggleItem}>
        <input type="hidden" name="id" value={item.id} />
        <input type="hidden" name="checked" value={String(!item.checked)} />
        <button
          type="submit"
          aria-label={item.checked ? "Uncheck item" : "Check item"}
          className="mt-0.5 rounded p-0.5 transition-colors hover:text-accent"
        >
          <CheckCircle checked={item.checked} />
        </button>
      </form>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm ${
            item.checked ? "text-muted line-through" : "text-foreground"
          }`}
        >
          {item.name}
        </p>
        {item.quantity || item.category ? (
          <div className="mt-0.5 flex gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {item.quantity ? <span>{item.quantity}</span> : null}
            {item.category ? (
              <span className="text-accent">{item.category}</span>
            ) : null}
          </div>
        ) : null}
      </div>

      <form action={deleteItem}>
        <input type="hidden" name="id" value={item.id} />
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

interface ListPanelProps {
  list: List;
  items: ListItem[];
}

export function ListPanel({ list, items }: ListPanelProps) {
  const [renaming, setRenaming] = useState(false);
  const [itemState, itemAction, itemPending] = useActionState<
    ActionResult,
    FormData
  >(createItem, {});

  const open = items.filter((i) => !i.checked);
  const done = items.filter((i) => i.checked);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {renaming ? (
          <form action={renameList} className="flex flex-1 gap-2">
            <input type="hidden" name="id" value={list.id} />
            <Input
              name="name"
              defaultValue={list.name}
              required
              aria-label="List name"
              className="max-w-xs"
            />
            <Button type="submit">Save</Button>
            <Button type="button" variant="ghost" onClick={() => setRenaming(false)}>
              Cancel
            </Button>
          </form>
        ) : (
          <h2 className="min-w-0 flex-1 basis-full break-words font-display text-2xl tracking-tight sm:basis-auto sm:text-3xl">
            {list.name}
          </h2>
        )}

        {!renaming ? (
          <div className="flex flex-wrap items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setRenaming(true)}
              className="font-mono text-[10px] uppercase tracking-[0.12em]"
            >
              Rename
            </Button>
            <form action={saveAsTemplate}>
              <input type="hidden" name="id" value={list.id} />
              <Button
                type="submit"
                variant="ghost"
                className="font-mono text-[10px] uppercase tracking-[0.12em]"
              >
                Save as template
              </Button>
            </form>
            <form action={deleteList}>
              <input type="hidden" name="id" value={list.id} />
              <Button
                type="submit"
                variant="danger"
                className="font-mono text-[10px] uppercase tracking-[0.12em]"
              >
                Delete
              </Button>
            </form>
          </div>
        ) : null}
      </div>

      <form action={itemAction} className="space-y-3 rounded-2xl border border-border bg-background p-4">
        <input type="hidden" name="list_id" value={list.id} />
        {itemState.error ? (
          <p className="text-sm text-red-600 dark:text-red-400">
            {itemState.error}
          </p>
        ) : null}
        <Input name="name" placeholder="Add an item…" required aria-label="Item name" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Qty">
            <Input name="quantity" placeholder="e.g. 2" />
          </Field>
          <Field label="Category">
            <Input
              name="category"
              list="list-categories"
              placeholder="Pick or type"
            />
            <datalist id="list-categories">
              {CATEGORY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
        </div>
        <Button type="submit" disabled={itemPending} className="w-full">
          {itemPending ? "Adding…" : "Add item"}
        </Button>
      </form>

      <div className="space-y-1.5">
        {open.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
        {done.map((item) => (
          <ItemRow key={item.id} item={item} />
        ))}
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted">
            This list is empty. Add your first item above.
          </p>
        ) : null}
      </div>
    </div>
  );
}