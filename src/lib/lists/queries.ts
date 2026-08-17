import { requireUser } from "@/lib/supabase/user";
import type { List, ListItem } from "./types";

export async function getLists(): Promise<List[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("grocery_lists")
    .select("*")
    .eq("is_template", false)
    .order("created_at");

  if (error) throw error;
  return (data ?? []) as List[];
}

export async function getTemplates(): Promise<List[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("grocery_lists")
    .select("*")
    .eq("is_template", true)
    .order("created_at");

  if (error) throw error;
  return (data ?? []) as List[];
}

export async function getItemsForList(listId: string): Promise<ListItem[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("grocery_items")
    .select("*")
    .eq("list_id", listId)
    .order("checked", { ascending: true })
    .order("category", { ascending: true, nullsFirst: true })
    .order("created_at");

  if (error) throw error;
  return (data ?? []) as ListItem[];
}

export interface ListsData {
  lists: List[];
  templates: List[];
  selectedList: List | null;
  items: ListItem[];
}

export interface ListWithItems {
  list: List;
  unchecked: ListItem[];
  checkedCount: number;
}

export async function getListsWithItems(): Promise<ListWithItems[]> {
  const lists = await getLists();
  if (lists.length === 0) return [];

  return Promise.all(
    lists.map(async (list) => {
      const items = await getItemsForList(list.id);
      const unchecked = items.filter((i) => !i.checked);
      return {
        list,
        unchecked,
        checkedCount: items.length - unchecked.length,
      };
    })
  );
}

export async function getListsData(listId: string | null): Promise<ListsData> {
  const [lists, templates] = await Promise.all([getLists(), getTemplates()]);

  const selectedList =
    (listId ? lists.find((l) => l.id === listId) : null) ?? lists[0] ?? null;

  const items = selectedList ? await getItemsForList(selectedList.id) : [];

  return { lists, templates, selectedList, items };
}