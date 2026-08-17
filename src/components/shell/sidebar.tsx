"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/lib/auth/actions";
import type { NotificationData } from "@/lib/notifications";
import { ThemeToggle } from "@/components/theme-toggle";

const navItems = [
  { href: "/", label: "Today" },
  { href: "/planner", label: "Planner" },
  { href: "/lists", label: "Lists" },
  { href: "/finance", label: "Finance" },
  { href: "/notes", label: "Notes" },
];

function BellIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-4 w-4"
      aria-hidden
    >
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-3.5 w-3.5"
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function formatDue(dueKey: string): string {
  const due = new Date(`${dueKey}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  return `in ${diff}d`;
}

export function Sidebar({ notifications }: { notifications: NotificationData }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const overdue = notifications.items.filter((n) => n.overdue);
  const upcoming = notifications.items.filter((n) => !n.overdue);

  const submitSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q");
    const value = String(q ?? "").trim();
    if (value) router.push(`/search?q=${encodeURIComponent(value)}`);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="shrink-0 leading-none">
          <span className="block font-display text-lg leading-none tracking-tight">
            adial
          </span>
          <span className="mt-1 block font-mono text-[9px] uppercase leading-none tracking-[0.2em] text-muted">
            a day in a life
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                isActive(item.href)
                  ? "bg-accent-soft text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <form
            onSubmit={submitSearch}
            className="hidden items-center gap-2 rounded-md bg-foreground/5 px-2.5 py-1.5 text-muted transition-colors focus-within:text-foreground sm:flex"
          >
            <SearchIcon />
            <input
              name="q"
              placeholder="Search…"
              aria-label="Search"
              className="w-24 bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </form>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={`Notifications (${notifications.count})`}
              className={`relative inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                open ? "text-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              <BellIcon />
              {notifications.count > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[9px] font-medium text-ink">
                  {notifications.count}
                </span>
              ) : null}
            </button>

            {open ? (
              <>
                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 z-10 cursor-default"
                />
                <div className="fixed inset-x-4 top-16 z-20 rounded-2xl border border-border bg-background p-2 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80">
                  <p className="px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                    Notifications
                  </p>
                  {notifications.items.length === 0 ? (
                    <p className="px-2 py-4 text-center text-sm text-muted">
                      All clear. Nothing due.
                    </p>
                  ) : (
                    <div className="max-h-80 space-y-3 overflow-y-auto py-1">
                      {overdue.length > 0 ? (
                        <div>
                          <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.15em] text-red-600 dark:text-red-400">
                            Overdue
                          </p>
                          {overdue.map((n) => (
                            <Link
                              key={`${n.kind}-${n.id}`}
                              href={n.href}
                              onClick={() => setOpen(false)}
                              className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-foreground/5"
                            >
                              <span className="truncate text-sm text-foreground">
                                {n.title}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-red-600 dark:text-red-400">
                                {formatDue(n.dueKey)}
                              </span>
                            </Link>
                          ))}
                        </div>
                      ) : null}
                      {upcoming.length > 0 ? (
                        <div>
                          <p className="px-2 pb-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
                            Due soon
                          </p>
                          {upcoming.map((n) => (
                            <Link
                              key={`${n.kind}-${n.id}`}
                              href={n.href}
                              onClick={() => setOpen(false)}
                              className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-foreground/5"
                            >
                              <span className="truncate text-sm text-foreground">
                                {n.title}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
                                {formatDue(n.dueKey)}
                              </span>
                            </Link>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </div>

          <ThemeToggle />
          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex h-8 items-center rounded-md px-2 font-mono text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-foreground"
            >
              Sign out
            </button>
          </form>

          <div className="relative sm:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                menuOpen ? "text-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              {menuOpen ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-4 w-4"
                  aria-hidden
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-4 w-4"
                  aria-hidden
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>

            {menuOpen ? (
              <>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 z-10 cursor-default"
                />
                <div className="absolute right-0 top-full z-20 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-background p-2 shadow-xl">
                  <form
                    onSubmit={submitSearch}
                    className="flex items-center gap-2 rounded-md bg-foreground/5 px-2.5 py-2 text-muted transition-colors focus-within:text-foreground"
                  >
                    <SearchIcon />
                    <input
                      name="q"
                      placeholder="Search…"
                      aria-label="Search"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
                    />
                  </form>
                  <nav className="mt-1 space-y-1">
                    {navItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                          isActive(item.href)
                            ? "bg-accent-soft text-foreground"
                            : "text-muted hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </nav>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}