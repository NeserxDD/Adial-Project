import type { Transaction } from "./types";

export interface MonthlySummary {
  income: number;
  spent: number;
  net: number;
  byCategory: { category: string; amount: number }[];
}

export interface Totals {
  income: number;
  spent: number;
  net: number;
}

export function computeTotals(transactions: Transaction[]): Totals {
  let income = 0;
  let spent = 0;

  for (const tx of transactions) {
    if (tx.type === "income") {
      income += tx.amount;
    } else {
      spent += tx.amount;
    }
  }

  return { income, spent, net: income - spent };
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