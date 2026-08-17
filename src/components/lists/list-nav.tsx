"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { createList, deleteTemplate, useTemplate, type ActionResult } from "@/lib/lists/actions";
import type { List } from "@/lib/lists/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ListNavProps {
  lists: List[];
  templates: List[];
  selectedListId: string | null;
}

export function ListNav({ lists, templates, selectedListId }: ListNavProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createList,
    {}
  );

  const select = (id: string) => router.push(`/lists?list=${id}`);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Lists
        </h2>
        <form action={formAction} className="flex gap-2">
          <Input name="name" placeholder="New list…" required aria-label="List name" />
          <Button type="submit" disabled={pending} className="shrink-0">
            Add
          </Button>
        </form>
        {state.error ? (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {state.error}
          </p>
        ) : null}
      </div>

      <div className="space-y-1">
        {lists.map((list) => (
          <button
            key={list.id}
            type="button"
            onClick={() => select(list.id)}
            className={`block w-full truncate rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
              list.id === selectedListId
                ? "border-accent bg-accent-soft text-foreground"
                : "border-border bg-background text-foreground hover:bg-foreground/5"
            }`}
          >
            {list.name}
          </button>
        ))}
        {lists.length === 0 ? (
          <p className="px-1 text-xs text-muted">No lists yet.</p>
        ) : null}
      </div>

      {templates.length > 0 ? (
        <div>
          <h2 className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Templates
          </h2>
          <div className="space-y-1">
            {templates.map((template) => (
              <div key={template.id} className="flex items-center gap-1">
                <form action={useTemplate} className="min-w-0 flex-1">
                  <input type="hidden" name="template_id" value={template.id} />
                  <button
                    type="submit"
                    className="block w-full truncate rounded-lg border border-dashed border-border px-3 py-2 text-left text-sm text-muted transition-colors hover:border-accent hover:text-foreground"
                  >
                    + {template.name}
                  </button>
                </form>
                <form action={deleteTemplate}>
                  <input type="hidden" name="id" value={template.id} />
                  <button
                    type="submit"
                    aria-label={`Delete template ${template.name}`}
                    title="Delete template"
                    className="rounded-md p-2 font-mono text-xs text-muted transition-colors hover:text-red-600 dark:hover:text-red-400"
                  >
                    ×
                  </button>
                </form>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}