import Link from "next/link";
import { requireUser } from "@/lib/supabase/user";
import { dateKey } from "@/lib/dates";
import { formatCurrency } from "@/lib/finance/types";

export const metadata = { title: "Search" };

interface Result {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
}

async function searchAll(q: string): Promise<{ [group: string]: Result[] }> {
  const { supabase } = await requireUser();
  const needle = `%${q}%`;

  const [{ data: tasks }, { data: events }, { data: notes }, { data: entries }, { data: bills }, { data: txs }] =
    await Promise.all([
      supabase
        .from("tasks")
        .select("*")
        .ilike("title", needle)
        .order("due_date", { ascending: true })
        .limit(8),
      supabase
        .from("events")
        .select("*")
        .ilike("title", needle)
        .order("start_time", { ascending: true })
        .limit(8),
      supabase
        .from("notes")
        .select("*")
        .or(`title.ilike.%${q}%,body.ilike.%${q}%`)
        .order("updated_at", { ascending: false })
        .limit(8),
      supabase
        .from("journal_entries")
        .select("*")
        .ilike("body", needle)
        .order("entry_date", { ascending: false })
        .limit(8),
      supabase
        .from("bills")
        .select("*")
        .ilike("name", needle)
        .order("due_date", { ascending: true })
        .limit(8),
      supabase
        .from("transactions")
        .select("*")
        .ilike("description", needle)
        .order("date", { ascending: false })
        .limit(8),
    ]);

  const groups: { [group: string]: Result[] } = {};

  if (tasks?.length) {
    groups.Tasks = (tasks as { id: string; title: string; due_date: string | null }[]).map(
      (t) => ({
        id: t.id,
        title: t.title,
        subtitle: t.due_date ? `Due ${t.due_date}` : "No due date",
        href: t.due_date ? `/planner?d=${t.due_date}` : "/planner",
      })
    );
  }
  if (events?.length) {
    groups.Events = (events as { id: string; title: string; start_time: string }[]).map(
      (e) => ({
        id: e.id,
        title: e.title,
        subtitle: dateKey(new Date(e.start_time)),
        href: `/planner?d=${dateKey(new Date(e.start_time))}`,
      })
    );
  }
  if (notes?.length) {
    groups.Notes = (notes as { id: string; title: string; body: string | null }[]).map(
      (n) => ({
        id: n.id,
        title: n.title || "Untitled",
        subtitle: n.body?.slice(0, 80) || undefined,
        href: `/notes?tab=notes&note=${n.id}`,
      })
    );
  }
  if (entries?.length) {
    groups["Journal"] = (
      entries as { id: string; entry_date: string; body: string }[]
    ).map((e) => ({
      id: e.id,
      title: e.entry_date,
      subtitle: e.body.slice(0, 80),
      href: `/notes?tab=journal&date=${e.entry_date}`,
    }));
  }
  if (bills?.length) {
    groups.Bills = (bills as { id: string; name: string; amount: number }[]).map(
      (b) => ({
        id: b.id,
        title: b.name,
        subtitle: formatCurrency(b.amount),
        href: "/finance",
      })
    );
  }
  if (txs?.length) {
    groups.Transactions = (
      txs as { id: string; description: string; amount: number; date: string }[]
    ).map((t) => ({
      id: t.id,
      title: t.description,
      subtitle: `${formatCurrency(t.amount)} · ${t.date}`,
      href: "/finance",
    }));
  }

  return groups;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const q = String(params.q ?? "").trim();
  const groups = q ? await searchAll(q) : {};

  const total = Object.values(groups).reduce((sum, g) => sum + g.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Search
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">
          {q ? `“${q}”` : "Search everything"}
        </h1>
        {q ? (
          <p className="mt-1 text-sm text-muted">
            {total === 0 ? "No results found." : `${total} result${total === 1 ? "" : "s"}.`}
          </p>
        ) : null}
      </div>

      {Object.entries(groups).map(([group, results]) => (
        <section key={group} className="rounded-2xl border border-border bg-background p-5">
          <h2 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            {group}
          </h2>
          <ul className="space-y-1">
            {results.map((r) => (
              <li key={r.id}>
                <Link
                  href={r.href}
                  className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-foreground/5"
                >
                  <span className="truncate text-sm text-foreground">{r.title}</span>
                  {r.subtitle ? (
                    <span className="truncate font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {r.subtitle}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {q && total === 0 ? (
        <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted">
          Nothing matched “{q}”. Try a different term.
        </p>
      ) : null}
    </div>
  );
}