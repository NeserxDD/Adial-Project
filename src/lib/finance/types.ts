import type { Recurrence } from "@/lib/planner/types";

export type TxType = "income" | "expense";

export interface Transaction {
  id: string;
  amount: number;
  type: TxType;
  category: string | null;
  description: string | null;
  date: string;
  created_at: string;
}

export const CATEGORY_SUGGESTIONS = [
  "Groceries",
  "Rent",
  "Utilities",
  "Bills",
  "Transport",
  "Dining",
  "Entertainment",
  "Health",
  "Other",
] as const;

export interface Bill {
  id: string;
  name: string;
  amount: number;
  due_date: string;
  recurrence: Recurrence | null;
  paid: boolean;
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n);
}

export function formatDate(s: string): string {
  return new Date(`${s}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}