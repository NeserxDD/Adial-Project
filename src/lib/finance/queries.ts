import { requireUser } from "@/lib/supabase/user";
import { nextOccurrenceAfter } from "@/lib/planner/recurrence";
import {
  dateKey,
  monthKey,
  parseDateKey,
} from "@/lib/dates";
import type { Bill, Transaction } from "./types";

export async function getTransactionsForMonth(
  month: Date
): Promise<Transaction[]> {
  const { supabase } = await requireUser();

  const start = monthKey(month.getFullYear(), month.getMonth()) + "-01";
  const end = monthKey(month.getFullYear(), month.getMonth() + 1) + "-01";

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .gte("date", start)
    .lt("date", end)
    .order("date", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Transaction[];
}

export interface MonthlySummary {
  income: number;
  spent: number;
  net: number;
  byCategory: { category: string; amount: number }[];
}

export function computeSummary(transactions: Transaction[]): MonthlySummary {
  let income = 0;
  let spent = 0;
  const categoryTotals = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type === "income") {
      income += tx.amount;
    } else {
      spent += tx.amount;
      const key = tx.category ?? "Uncategorized";
      categoryTotals.set(key, (categoryTotals.get(key) ?? 0) + tx.amount);
    }
  }

  const byCategory = [...categoryTotals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return { income, spent, net: income - spent, byCategory };
}

export interface BillWithNextDue extends Bill {
  next_due: string;
  overdue: boolean;
}

export async function getBillsWithNextDue(): Promise<BillWithNextDue[]> {
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("bills")
    .select("*")
    .order("due_date");

  if (error) throw error;

  const todayKey = dateKey(new Date());
  const today = new Date();

  return ((data ?? []) as Bill[]).map((bill) => {
    if (bill.recurrence) {
      const next = nextOccurrenceAfter(
        parseDateKey(bill.due_date),
        bill.recurrence,
        today
      );
      const nextKey = next ? dateKey(next) : bill.due_date;
      return {
        ...bill,
        next_due: nextKey,
        overdue: !bill.paid && nextKey < todayKey,
      };
    }
    return {
      ...bill,
      next_due: bill.due_date,
      overdue: !bill.paid && bill.due_date < todayKey,
    };
  });
}