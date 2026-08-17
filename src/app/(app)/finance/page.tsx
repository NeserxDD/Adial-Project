import { Summary } from "@/components/finance/summary";
import { TransactionPanel } from "@/components/finance/transaction-panel";
import { BillsPanel } from "@/components/finance/bills-panel";
import {
  computeSummary,
  getBillsWithNextDue,
  getTotals,
  getTransactionsForMonth,
} from "@/lib/finance/queries";
import { parseMonthKey } from "@/lib/dates";

export const metadata = { title: "Finance" };

export default async function FinancePage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string }>;
}) {
  const params = await searchParams;
  const now = new Date();

  const parsed = params.m ? parseMonthKey(params.m) : null;
  const viewYear = parsed?.year ?? now.getFullYear();
  const viewMonth = parsed?.month ?? now.getMonth();

  const [transactions, bills, totals] = await Promise.all([
    getTransactionsForMonth(new Date(viewYear, viewMonth, 1)),
    getBillsWithNextDue(),
    getTotals(),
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

      <Summary year={viewYear} month={viewMonth} summary={summary} totals={totals} />

      <div className="grid gap-6 lg:grid-cols-2">
        <TransactionPanel transactions={transactions} />
        <BillsPanel bills={bills} />
      </div>
    </div>
  );
}