"use client";

import { useEffect, useRef, useState } from "react";
import { useActionState } from "react";
import {
  createItem,
  deleteItem,
  deleteList,
  renameList,
  saveAsTemplate,
  toggleItem,
  updateItem,
  type ActionResult,
} from "@/lib/lists/actions";
import {
  CATEGORY_SUGGESTIONS,
  type List,
  type ListItem,
} from "@/lib/lists/types";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/check-icon";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

async function updateItemAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await updateItem(formData);
  return {};
}

function EditItemForm({
  item,
  onDone,
}: {
  item: ListItem;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(updateItemAction, {});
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
      <input type="hidden" name="id" value={item.id} />
      {state?.error ? (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      ) : null}
      <Input name="name" defaultValue={item.name} required aria-label="Item name" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Qty">
          <Input name="quantity" defaultValue={item.quantity ?? ""} placeholder="e.g. 2" />
        </Field>
        <Field label="Category">
          <Input
            name="category"
            defaultValue={item.category ?? ""}
            list={`list-categories-edit-${item.id}`}
            placeholder="Pick or type"
          />
          <datalist id={`list-categories-edit-${item.id}`}>
            {CATEGORY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
      </div>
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

function ItemRow({ item }: { item: ListItem }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <EditItemForm item={item} onDone={() => setEditing(false)} />;
  }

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
          <CheckIcon checked={item.checked} />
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

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          onClick={() => setEditing(true)}
          className="px-2 font-mono text-[10px] uppercase tracking-[0.12em]"
        >
          Edit
        </Button>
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