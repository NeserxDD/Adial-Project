import Link from "next/link";
import { NotesTab } from "@/components/notes/notes-tab";
import { JournalTab } from "@/components/notes/journal-tab";
import {
  getJournalEntry,
  getNotes,
  getRecentJournalEntries,
} from "@/lib/notes/queries";
import { dateKey } from "@/lib/dates";

export const metadata = { title: "Notes" };

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; note?: string; date?: string }>;
}) {
  const params = await searchParams;
  const tab = params.tab === "journal" ? "journal" : "notes";
  const today = dateKey(new Date());
  const date = params.date ?? today;

  const [notes, entry, recent] = await Promise.all([
    tab === "notes" ? getNotes() : Promise.resolve([]),
    tab === "journal" ? getJournalEntry(date) : Promise.resolve(null),
    tab === "journal" ? getRecentJournalEntries() : Promise.resolve([]),
  ]);

  const tabClass = (t: string) =>
    `rounded-md px-3 py-1.5 text-sm transition-colors ${
      tab === t
        ? "bg-accent-soft text-foreground"
        : "text-muted hover:text-foreground"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
            Notes
          </p>
          <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">
            Notes & journal
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <Link href="/notes?tab=notes" className={tabClass("notes")}>
            Notes
          </Link>
          <Link href={`/notes?tab=journal&date=${date}`} className={tabClass("journal")}>
            Journal
          </Link>
        </div>
      </div>

      {tab === "notes" ? (
        <NotesTab notes={notes} initialNoteId={params.note ?? null} />
      ) : (
        <JournalTab date={date} entry={entry} recent={recent} />
      )}
    </div>
  );
}