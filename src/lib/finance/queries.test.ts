import { describe, expect, it } from "vitest";
import { computeSummary, computeTotals } from "./summary";
import type { Transaction } from "./types";

function tx(overrides: Partial<Transaction>): Transaction {
  return {
    id: "tx",
    amount: 0,
    type: "expense",
    category: null,
    description: null,
    date: "2026-08-01",
    created_at: "2026-08-01T00:00:00Z",
    ...overrides,
  };
}

describe("computeTotals", () => {
  it("returns zeroes for no transactions", () => {
    expect(computeTotals([])).toEqual({ income: 0, spent: 0, net: 0 });
  });

  it("sums income and spent across all time", () => {
    const transactions = [
      tx({ amount: 2000, type: "income" }),
      tx({ amount: 100, type: "expense" }),
      tx({ amount: 3000, type: "income", date: "2026-01-15" }),
      tx({ amount: 250, type: "expense", date: "2026-02-10" }),
    ];

    expect(computeTotals(transactions)).toEqual({
      income: 5000,
      spent: 350,
      net: 4650,
    });
  });
});

describe("computeSummary", () => {
  it("computes income, spent, and net for the month", () => {
    const transactions = [
      tx({ amount: 2000, type: "income" }),
      tx({ amount: 500, type: "expense", category: "Rent" }),
      tx({ amount: 100, type: "expense", category: "Groceries" }),
    ];

    const summary = computeSummary(transactions);
    expect(summary.income).toBe(2000);
    expect(summary.spent).toBe(600);
    expect(summary.net).toBe(1400);
  });

  it("groups spending by category, sorted highest first", () => {
    const transactions = [
      tx({ amount: 500, type: "expense", category: "Rent" }),
      tx({ amount: 100, type: "expense", category: "Groceries" }),
      tx({ amount: 300, type: "expense", category: "Rent" }),
      tx({ amount: 50, type: "expense" }),
    ];

    expect(computeSummary(transactions).byCategory).toEqual([
      { category: "Rent", amount: 800 },
      { category: "Groceries", amount: 100 },
      { category: "Uncategorized", amount: 50 },
    ]);
  });

  it("excludes income from the category breakdown", () => {
    const transactions = [
      tx({ amount: 2000, type: "income", category: "Salary" }),
      tx({ amount: 100, type: "expense", category: "Groceries" }),
    ];

    expect(computeSummary(transactions).byCategory).toEqual([
      { category: "Groceries", amount: 100 },
    ]);
  });
});
