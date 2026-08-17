import Link from "next/link";
import { monthKey, monthKeyOffset } from "@/lib/dates";
import { formatCurrency } from "@/lib/finance/types";
import type { MonthlySummary, Totals } from "@/lib/finance/queries";

interface SummaryProps {
  year: number;
  month: number;
  summary: MonthlySummary;
  totals: Totals;
}

export function Summary({ year, month, summary, totals }: SummaryProps) {
  const current = new Date();
  const currentKey = monthKey(current.getFullYear(), current.getMonth());

  const monthTitle = new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const nav = (delta: number) => `/finance?m=${monthKeyOffset(year, month, delta)}`;

  const cards = [
    { label: "Income", value: summary.income, className: "text-foreground" },
    { label: "Spent", value: -summary.spent, className: "text-red-600 dark:text-red-400" },
    {
      label: "Net",
      value: summary.net,
      className:
        summary.net >= 0
          ? "text-foreground"
          : "text-red-600 dark:text-red-400",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Link
            href={nav(-1)}
            aria-label="Previous month"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            ‹
          </Link>
          <span className="min-w-32 text-center font-display text-xl tracking-tight">
            {monthTitle}
          </span>
          <Link
            href={nav(1)}
            aria-label="Next month"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            ›
          </Link>
        </div>
        {monthKey(year, month) !== currentKey ? (
          <Link
            href={`/finance?m=${currentKey}`}
            className="rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            This month
          </Link>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="flex items-baseline justify-between gap-2 rounded-2xl border border-border bg-background p-4 sm:block"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              {card.label}
            </p>
            <p
              className={`mt-1 font-display text-lg tabular-nums sm:text-2xl ${card.className}`}
            >
              {formatCurrency(Math.abs(card.value))}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
        <div className="flex items-baseline justify-between gap-2 rounded-2xl border border-dashed border-border bg-background p-4 sm:block">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            All time · Total income
          </p>
          <p className="mt-1 font-display text-lg tabular-nums text-foreground sm:text-xl">
            {formatCurrency(totals.income)}
          </p>
        </div>
        <div className="flex items-baseline justify-between gap-2 rounded-2xl border border-dashed border-border bg-background p-4 sm:block">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            All time · Total net
          </p>
          <p
            className={`mt-1 font-display text-lg tabular-nums sm:text-xl ${
              totals.net >= 0
                ? "text-foreground"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {formatCurrency(Math.abs(totals.net))}
          </p>
        </div>
      </div>

      {summary.byCategory.length > 0 ? (
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Spending by category
          </p>
          <div className="space-y-2">
            {summary.byCategory.map(({ category, amount }) => (
              <div key={category} className="flex items-center gap-3">
                <span className="w-28 truncate text-sm text-foreground">
                  {category}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/5">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{
                      width: `${Math.min(
                        100,
                        (amount / summary.spent) * 100
                      )}%`,
                    }}
                  />
                </div>
                <span className="w-16 text-right font-mono text-xs text-muted">
                  {formatCurrency(amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}