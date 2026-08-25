import Link from "next/link";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <Link href="/login" className="mb-6 block">
        <span className="font-display text-3xl tracking-tight">adial</span>
        <span className="block text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          a day in a life
        </span>
      </Link>
      <p className="mb-8 text-center text-sm text-muted">
        Plan the day. Keep the lists. Mind the money.
      </p>
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-7">
        {children}
      </div>
    </div>
  );
}
