import { ListNav } from "@/components/grocery/list-nav";
import { ListPanel } from "@/components/grocery/list-panel";
import { getGroceryData } from "@/lib/grocery/queries";

export const metadata = { title: "Grocery" };

export default async function GroceryPage({
  searchParams,
}: {
  searchParams: Promise<{ list?: string }>;
}) {
  const params = await searchParams;
  const { lists, templates, selectedList, items } = await getGroceryData(
    params.list ?? null
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Grocery
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">
          Shopping lists
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <ListNav
          lists={lists}
          templates={templates}
          selectedListId={selectedList?.id ?? null}
        />
        {selectedList ? (
          <ListPanel list={selectedList} items={items} />
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
            Create your first list to get started.
          </p>
        )}
      </div>
    </div>
  );
}