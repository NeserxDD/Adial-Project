import { ListNav } from "@/components/lists/list-nav";
import { ListPanel } from "@/components/lists/list-panel";
import { getListsData } from "@/lib/lists/queries";

export const metadata = { title: "Lists" };

export default async function ListsPage({
  searchParams,
}: {
  searchParams: Promise<{ list?: string }>;
}) {
  const params = await searchParams;
  const { lists, templates, selectedList, items } = await getListsData(
    params.list ?? null
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Lists
        </p>
        <h1 className="mt-1 font-display text-4xl font-medium tracking-tight">
          Anything, listed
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