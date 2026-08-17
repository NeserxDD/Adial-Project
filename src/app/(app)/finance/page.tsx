import { Summary } from "@/components/finance/summary";
import { TransactionPanel } from "@/components/finance/transaction-panel";
import { BillsPanel } from "@/components/finance/bills-panel";
import {
  computeSummary,
  getBillsWithNextDue,
  getTransactionsForMonth,
} from "@/lib/finance/queries";

export const metadata = { title: "Finance" };

export default async function FinancePage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string }>;
}) {
  const params = await searchParams;
  const now = new Date();

  const [year, month] = params.m
    ? params.m.split("-").map(Number)
    : [now.getFullYear(), now.getMonth()];

  const validMonth =
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    month >= 0 &&
    month <= 11;
  const viewYear = validMonth ? year : now.getFullYear();
  const viewMonth = validMonth ? month : now.getMonth();

  const [transactions, bills] = await Promise.all([
    getTransactionsForMonth(new Date(viewYear, viewMonth, 1)),
    getBillsWithNextDue(),
  ]);

  const summary = computeSummary(transactions);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Finance
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">
          Money, simply
        </h1>
      </div>

      <Summary year={viewYear} month={viewMonth} summary={summary} />

      <div className="grid gap-6 lg:grid-cols-2">
        <TransactionPanel transactions={transactions} />
        <BillsPanel bills={bills} />
      </div>
    </div>
  );
}