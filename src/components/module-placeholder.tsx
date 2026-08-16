export function ModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          {title}
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">
          {title}
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted">{description}</p>
      </div>

      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-border">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Coming in phase 1
        </p>
      </div>
    </div>
  );
}