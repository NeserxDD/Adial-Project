export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background/80">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">© {year} Ernes Glenn Dalope</p>
          <nav className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.15em]">
            <a
              href="https://ernesdalope.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Website
            </a>
            <span className="text-border" aria-hidden>
              ·
            </span>
            <a
              href="mailto:ernesdalope02@gmail.com"
              className="text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Email
            </a>
            <span className="text-border" aria-hidden>
              ·
            </span>
            <a
              href="https://github.com/NeserxDD/adial-project"
              target="_blank"
              rel="noreferrer"
              className="text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              GitHub
            </a>
          </nav>
        </div>
        <div className="mt-4 border-t border-border/60 pt-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted/80">
            Built with Next.js · Supabase · Tailwind CSS · TypeScript
          </p>
        </div>
      </div>
    </footer>
  );
}
