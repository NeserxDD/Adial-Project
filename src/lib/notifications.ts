import { requireUser } from "@/lib/supabase/user";
import { nextOccurrenceAfter, occurrencesInRange } from "@/lib/planner/recurrence";
import { dateKey, parseDateKey } from "@/lib/dates";
import type { Task } from "@/lib/planner/types";
import type { Bill } from "@/lib/finance/types";

export interface Notification {
  id: string;
  kind: "task" | "bill";
  title: string;
  dueKey: string;
  overdue: boolean;
  href: string;
}

export interface NotificationData {
  items: Notification[];
  count: number;
}

function push(
  result: Notification[],
  n: Omit<Notification, "dueKey" | "overdue"> & { dueKey: string; overdue: boolean }
) {
  result.push(n);
}

export async function getNotifications(): Promise<NotificationData> {
  const { supabase } = await requireUser();

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrowStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  );
  const todayKey = dateKey(now);
  const soonKey = dateKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7)
  );

  const [{ data: tasks }, { data: bills }] = await Promise.all([
    supabase.from("tasks").select("*").eq("completed", false),
    supabase.from("bills").select("*").eq("paid", false),
  ]);

  const items: Notification[] = [];

  for (const task of (tasks ?? []) as Task[]) {
    if (!task.due_date) continue;
    const base = parseDateKey(task.due_date);

    if (task.recurrence) {
      const dueToday =
        occurrencesInRange(base, task.recurrence, todayStart, tomorrowStart)
          .length > 0;
      if (dueToday) {
        push(items, {
          id: task.id,
          kind: "task",
          title: task.title,
          dueKey: todayKey,
          overdue: false,
          href: "/planner",
        });
      }
    } else if (task.due_date < todayKey || task.due_date <= soonKey) {
      push(items, {
        id: task.id,
        kind: "task",
        title: task.title,
        dueKey: task.due_date,
        overdue: task.due_date < todayKey,
        href: "/planner",
      });
    }
  }

  for (const bill of (bills ?? []) as Bill[]) {
    let nextKey: string;
    let overdue: boolean;

    if (bill.recurrence) {
      const next = nextOccurrenceAfter(
        parseDateKey(bill.due_date),
        bill.recurrence,
        todayStart
      );
      if (!next) continue;
      nextKey = dateKey(next);
      overdue = nextKey < todayKey;
    } else {
      nextKey = bill.due_date;
      overdue = nextKey < todayKey;
    }

    if (overdue || nextKey <= soonKey) {
      push(items, {
        id: bill.id,
        kind: "bill",
        title: bill.name,
        dueKey: nextKey,
        overdue,
        href: "/finance",
      });
    }
  }

  items.sort((a, b) => a.dueKey.localeCompare(b.dueKey));

  return { items, count: items.length };
}