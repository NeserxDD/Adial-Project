"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveJournal } from "@/lib/notes/actions";
import { promptForDate, type JournalEntry } from "@/lib/notes/types";
import { parseDateKey } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface JournalTabProps {
  date: string;
  entry: JournalEntry | null;
  recent: JournalEntry[];
}

export function JournalTab({ date, entry, recent }: JournalTabProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(entry?.body ?? "");
  const [saved, setSaved] = useState(false);

  const prompt = promptForDate(parseDateKey(date));

  const selectDate = (value: string) => {
    router.push(`/notes?tab=journal&date=${value}`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0 space-y-4">
        <div>
          <p className="font-display text-xl text-accent">“{prompt}”</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Today&apos;s prompt
          </p>
        </div>

        <Input
          type="date"
          value={date}
          onChange={(e) => selectDate(e.target.value)}
          aria-label="Journal date"
          className="max-w-48"
        />

        <form
          action={saveJournal}
          onSubmit={() => setSaved(true)}
          className="space-y-3"
        >
          <input type="hidden" name="entry_date" value={date} />
          <textarea
            name="body"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setSaved(false);
            }}
            placeholder="How was your day?"
            rows={14}
            className="w-full resize-y break-words rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed outline-none transition-colors focus:border-accent"
          />
          <div className="flex items-center gap-3">
            <Button type="submit">Save entry</Button>
            {saved ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-accent">
                Saved
              </span>
            ) : null}
          </div>
        </form>
      </div>

      <div className="min-w-0">
        <h3 className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Past entries
        </h3>
        <div className="space-y-1">
          {recent.map((e) => (
            <button
              key={e.entry_date}
              type="button"
              onClick={() => {
                setDraft(e.body);
                selectDate(e.entry_date);
              }}
              className={`block w-full truncate rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                e.entry_date === date
                  ? "border-accent bg-accent-soft text-foreground"
                  : "border-border bg-background text-foreground hover:bg-foreground/5"
              }`}
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {new Date(`${e.entry_date}T00:00:00`).toLocaleDateString(
                  "en-US",
                  { month: "short", day: "numeric", year: "numeric" }
                )}
              </span>
              <span className="mt-0.5 block truncate text-xs text-muted">
                {e.body.slice(0, 50) || "Empty entry"}
              </span>
            </button>
          ))}
          {recent.length === 0 ? (
            <p className="px-1 py-4 text-center text-xs text-muted">
              No entries yet.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}