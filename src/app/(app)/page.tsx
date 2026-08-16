export default function TodayPage() {
  const now = new Date();
  const date = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Today
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          {date}
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { name: "Planner", note: "Tasks & calendar" },
          { name: "Grocery", note: "Your lists" },
          { name: "Finance", note: "Spending & bills" },
          { name: "Notes", note: "Journal & ideas" },
        ].map((mod) => (
          <div
            key={mod.name}
            className="rounded-2xl border border-border bg-background p-5"
          >
            <h2 className="font-display text-lg">{mod.name}</h2>
            <p className="mt-1 text-sm text-muted">{mod.note}</p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
              Coming in phase 1
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}