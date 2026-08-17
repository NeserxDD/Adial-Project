import { requireUser } from "@/lib/supabase/user";
import type { GroceryItem, GroceryList } from "./types";

export async function getLists(): Promise<GroceryList[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("grocery_lists")
    .select("*")
    .eq("is_template", false)
    .order("created_at");

  if (error) throw error;
  return (data ?? []) as GroceryList[];
}

export async function getTemplates(): Promise<GroceryList[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("grocery_lists")
    .select("*")
    .eq("is_template", true)
    .order("created_at");

  if (error) throw error;
  return (data ?? []) as GroceryList[];
}

export async function getItemsForList(listId: string): Promise<GroceryItem[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("grocery_items")
    .select("*")
    .eq("list_id", listId)
    .order("checked", { ascending: true })
    .order("category", { ascending: true, nullsFirst: true })
    .order("created_at");

  if (error) throw error;
  return (data ?? []) as GroceryItem[];
}

export interface GroceryData {
  lists: GroceryList[];
  templates: GroceryList[];
  selectedList: GroceryList | null;
  items: GroceryItem[];
}

export interface ActiveList {
  list: GroceryList;
  unchecked: GroceryItem[];
  checkedCount: number;
}

export async function getActiveList(): Promise<ActiveList | null> {
  const lists = await getLists();
  if (lists.length === 0) return null;
  const list = lists[0];
  const items = await getItemsForList(list.id);
  return {
    list,
    unchecked: items.filter((i) => !i.checked),
    checkedCount: items.length - items.filter((i) => !i.checked).length,
  };
}

export async function getGroceryData(listId: string | null): Promise<GroceryData> {
  const [lists, templates] = await Promise.all([getLists(), getTemplates()]);

  const selectedList =
    (listId ? lists.find((l) => l.id === listId) : null) ?? lists[0] ?? null;

  const items = selectedList ? await getItemsForList(selectedList.id) : [];

  return { lists, templates, selectedList, items };
}