import Link from "next/link";
import { getTaskOccurrencesForDate } from "@/lib/planner/queries";
import { getBillsWithNextDue, type BillWithNextDue } from "@/lib/finance/queries";
import { formatCurrency } from "@/lib/finance/types";
import { getActiveList } from "@/lib/grocery/queries";
import { getJournalEntry } from "@/lib/notes/queries";
import { promptForDate } from "@/lib/notes/types";
import { toggleTask } from "@/lib/planner/actions";
import { toggleItem } from "@/lib/grocery/actions";
import { dateKey } from "@/lib/dates";

function dueLabel(dueKey: string): string {
  const due = new Date(`${dueKey}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "Due today";
  if (diff === 1) return "Due tomorrow";
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  return `Due in ${diff}d`;
}

function Checkbox({
  checked,
  label,
}: {
  checked: boolean;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={`h-4 w-4 shrink-0 ${checked ? "text-accent" : "text-muted"}`}
      role="img"
      aria-label={label}
    >
      <circle cx="12" cy="12" r="9" />
      {checked ? <path d="m8.5 12 2.5 2.5 4.5-5" /> : null}
    </svg>
  );
}

function Card({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-background p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default async function TodayPage() {
  const now = new Date();
  const todayKey = dateKey(now);
  const soonKey = dateKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7)
  );

  const [occurrences, bills, activeList, journal] = await Promise.all([
    getTaskOccurrencesForDate(now),
    getBillsWithNextDue(),
    getActiveList(),
    getJournalEntry(todayKey),
  ]);

  const tasks = occurrences.filter((o) => !o.task.completed);

  const upcomingBills = bills
    .filter((b: BillWithNextDue) => !b.paid && (b.overdue || b.next_due <= soonKey))
    .sort((a, b) => a.next_due.localeCompare(b.next_due));

  const displayDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Today
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          {displayDate}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card
            title={`Tasks · ${tasks.length}`}
            action={
              <Link
                href="/planner"
                className="font-mono text-[10px] uppercase tracking-[0.15em] text-accent hover:underline"
              >
                Planner →
              </Link>
            }
          >
            {tasks.length > 0 ? (
              <ul className="space-y-1">
                {tasks.slice(0, 8).map(({ task }) => (
                  <li key={task.id} className="flex items-center gap-3">
                    <form action={toggleTask}>
                      <input type="hidden" name="id" value={task.id} />
                      <input type="hidden" name="completed" value="true" />
                      <button
                        type="submit"
                        aria-label={`Complete ${task.title}`}
                        className="rounded p-0.5 transition-colors hover:text-accent"
                      >
                        <Checkbox checked={false} label={`Complete ${task.title}`} />
                      </button>
                    </form>
                    <span className="flex-1 truncate text-sm text-foreground">
                      {task.title}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                      {task.due_time
                        ? new Date(`2000-01-01T${task.due_time}`).toLocaleTimeString(
                            "en-US",
                            { hour: "numeric", minute: "2-digit" }
                          )
                        : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-center text-sm text-muted">
                Nothing due today. Enjoy it.
              </p>
            )}
          </Card>

          <Card
            title="Shopping list"
            action={
              activeList ? (
                <Link
                  href="/grocery"
                  className="font-mono text-[10px] uppercase tracking-[0.15em] text-accent hover:underline"
                >
                  {activeList.list.name} →
                </Link>
              ) : undefined
            }
          >
            {activeList && activeList.unchecked.length > 0 ? (
              <ul className="space-y-1">
                {activeList.unchecked.slice(0, 8).map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <form action={toggleItem}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="checked" value="true" />
                      <button
                        type="submit"
                        aria-label={`Check off ${item.name}`}
                        className="rounded p-0.5 transition-colors hover:text-accent"
                      >
                        <Checkbox checked={false} label={`Check off ${item.name}`} />
                      </button>
                    </form>
                    <span className="flex-1 truncate text-sm text-foreground">
                      {item.name}
                    </span>
                    {item.quantity ? (
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                        {item.quantity}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-center text-sm text-muted">
                {activeList
                  ? "List complete — nothing to grab."
                  : "No lists yet. Head to the grocery module to start one."}
              </p>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Bills">
            {upcomingBills.length > 0 ? (
              <ul className="space-y-2">
                {upcomingBills.slice(0, 6).map((bill) => (
                  <li key={bill.id}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm text-foreground">
                        {bill.name}
                      </span>
                      <span className="font-mono text-sm text-foreground">
                        {formatCurrency(bill.amount)}
                      </span>
                    </div>
                    <p
                      className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
                        bill.overdue
                          ? "text-red-600 dark:text-red-400"
                          : "text-accent"
                      }`}
                    >
                      {dueLabel(bill.next_due)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-4 text-center text-sm text-muted">
                No bills due in the next week.
              </p>
            )}
            <Link
              href="/finance"
              className="mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.15em] text-accent hover:underline"
            >
              Finance →
            </Link>
          </Card>

          <Card title="Journal">
            {journal ? (
              <div>
                <p className="line-clamp-4 whitespace-pre-line text-sm text-foreground">
                  {journal.body}
                </p>
                <Link
                  href="/notes?tab=journal"
                  className="mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.15em] text-accent hover:underline"
                >
                  Continue →
                </Link>
              </div>
            ) : (
              <div>
                <p className="font-display text-lg text-accent">
                  “{promptForDate(now)}”
                </p>
                <p className="mt-1 text-sm text-muted">
                  A prompt to end your day. Take a minute to write.
                </p>
                <Link
                  href="/notes?tab=journal"
                  className="mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.15em] text-accent hover:underline"
                >
                  Write →
                </Link>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}