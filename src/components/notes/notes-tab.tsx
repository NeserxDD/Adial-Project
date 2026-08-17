"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { createNote, deleteNote, updateNote } from "@/lib/notes/actions";
import type { Note } from "@/lib/notes/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NotesTabProps {
  notes: Note[];
  initialNoteId: string | null;
}

export function NotesTab({ notes, initialNoteId }: NotesTabProps) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(initialNoteId);

  useEffect(() => {
    setSelectedId(initialNoteId);
  }, [initialNoteId]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const note of notes) for (const tag of note.tags) set.add(tag);
    return [...set].sort();
  }, [notes]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return notes.filter((note) => {
      if (activeTag && !note.tags.includes(activeTag)) return false;
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        (note.body ?? "").toLowerCase().includes(q) ||
        note.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, deferredQuery, activeTag]);

  const selected = notes.find((n) => n.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search notes…"
          aria-label="Search notes"
        />

        {allTags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
                activeTag === null
                  ? "bg-foreground text-background"
                  : "bg-foreground/5 text-muted hover:text-foreground"
              }`}
            >
              All
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
                  activeTag === tag
                    ? "bg-foreground text-background"
                    : "bg-foreground/5 text-muted hover:text-foreground"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        ) : null}

        <div className="space-y-1.5">
          {filtered.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => setSelectedId(note.id)}
              className={`block w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                note.id === selected?.id
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-background hover:bg-foreground/5"
              }`}
            >
              <p className="truncate text-sm text-foreground">
                {note.title || "Untitled"}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted">
                {note.body?.slice(0, 60) || "No text yet"}
              </p>
            </button>
          ))}
          {filtered.length === 0 ? (
            <p className="px-1 py-4 text-center text-xs text-muted">
              No notes match.
            </p>
          ) : null}
        </div>

        <form action={createNote}>
          <Button type="submit" variant="ghost" className="w-full">
            + New note
          </Button>
        </form>
      </div>

      <div className="min-w-0">
        {selected ? (
          <div className="space-y-3 rounded-2xl border border-border bg-background p-5">
            <form action={updateNote} className="space-y-3">
              <input type="hidden" name="id" value={selected.id} />
              <Input
                name="title"
                defaultValue={selected.title}
                aria-label="Note title"
                className="font-display text-lg"
              />
              <Input
                name="tags"
                defaultValue={selected.tags.join(", ")}
                placeholder="Tags, comma separated"
                aria-label="Tags"
              />
              <textarea
                name="body"
                defaultValue={selected.body ?? ""}
                placeholder="Write something…"
                rows={12}
                className="w-full resize-y break-words rounded-lg border border-border bg-background p-3 text-sm leading-relaxed outline-none transition-colors focus:border-accent"
              />
              <Button type="submit">Save</Button>
            </form>
            <form action={deleteNote} className="flex justify-end">
              <input type="hidden" name="id" value={selected.id} />
              <Button type="submit" variant="danger">
                Delete
              </Button>
            </form>
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-border">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Create a note to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
}