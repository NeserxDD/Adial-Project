import { requireUser } from "@/lib/supabase/user";
import { nextOccurrenceAfter } from "@/lib/planner/recurrence";
import {
  dateKey,
  monthKey,
  parseDateKey,
} from "@/lib/dates";
import { computeTotals, type Totals } from "./summary";
import type { Bill, Transaction } from "./types";

export { computeSummary } from "./summary";
export type { MonthlySummary, Totals } from "./summary";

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

export async function getAllTransactions(): Promise<Transaction[]> {
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("transactions")
    .select("id, amount, type, category, description, date, created_at")
    .order("date", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Transaction[];
}

export async function getTotals(): Promise<Totals> {
  return computeTotals(await getAllTransactions());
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