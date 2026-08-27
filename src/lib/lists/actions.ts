"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/user";

export type ActionResult = { error?: string };

export async function createList(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "A list needs a name." };

  const { error } = await supabase
    .from("grocery_lists")
    .insert({ user_id: user.id, name })
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/lists");
  revalidatePath("/");
  return {};
}

export async function renameList(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!id || !name) return;

  await supabase.from("grocery_lists").update({ name }).eq("id", id);
  revalidatePath("/lists");
  revalidatePath("/");
}

export async function deleteList(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("grocery_lists").delete().eq("id", id);
  revalidatePath("/lists");
  revalidatePath("/");
}

export async function createItem(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase } = await requireUser();

  const listId = String(formData.get("list_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!listId) return { error: "This item is missing its list. Refresh and try again." };
  if (!name) return { error: "An item needs a name." };

  const quantity = String(formData.get("quantity") ?? "").trim() || null;
  const category = String(formData.get("category") ?? "").trim() || null;

  const { error } = await supabase.from("grocery_items").insert({
    list_id: listId,
    name,
    quantity,
    category,
  });

  if (error) return { error: error.message };
  revalidatePath("/lists");
  revalidatePath("/");
  return {};
}

export async function toggleItem(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  const checked = formData.get("checked") === "true";

  await supabase.from("grocery_items").update({ checked }).eq("id", id);
  revalidatePath("/lists");
  revalidatePath("/");
}

export async function deleteItem(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("grocery_items").delete().eq("id", id);
  revalidatePath("/lists");
  revalidatePath("/");
}

export async function updateItem(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!id || !name) return;

  const quantity = String(formData.get("quantity") ?? "").trim() || null;
  const category = String(formData.get("category") ?? "").trim() || null;

  await supabase
    .from("grocery_items")
    .update({ name, quantity, category })
    .eq("id", id);

  revalidatePath("/lists");
  revalidatePath("/");
}

async function copyItems(
  sourceListId: string,
  targetListId: string
): Promise<void> {
  const { supabase } = await requireUser();
  const { data: items } = await supabase
    .from("grocery_items")
    .select("*")
    .eq("list_id", sourceListId)
    .order("created_at");

  if (items && items.length > 0) {
    await supabase.from("grocery_items").insert(
      items.map((item) => ({
        list_id: targetListId,
        name: item.name,
        quantity: item.quantity,
        category: item.category,
      }))
    );
  }
}

export async function saveAsTemplate(formData: FormData): Promise<void> {
  const { supabase, user } = await requireUser();

  const listId = String(formData.get("id") ?? "");
  if (!listId) return;

  const { data: list } = await supabase
    .from("grocery_lists")
    .select("name")
    .eq("id", listId)
    .single();

  if (!list) return;

  const { data: template } = await supabase
    .from("grocery_lists")
    .insert({ user_id: user.id, name: list.name, is_template: true })
    .select("id")
    .single();

  if (template) {
    await copyItems(listId, template.id);
  }
  revalidatePath("/lists");
  revalidatePath("/");
}

export async function useTemplate(formData: FormData): Promise<void> {
  const { supabase, user } = await requireUser();

  const templateId = String(formData.get("template_id") ?? "");
  if (!templateId) return;

  const { data: template } = await supabase
    .from("grocery_lists")
    .select("name")
    .eq("id", templateId)
    .eq("is_template", true)
    .single();

  if (!template) return;

  const { data: list } = await supabase
    .from("grocery_lists")
    .insert({ user_id: user.id, name: template.name })
    .select("id")
    .single();

  if (list) {
    await copyItems(templateId, list.id);
    revalidatePath("/lists");
    revalidatePath("/");
    redirect(`/lists?list=${list.id}`);
  }
}

export async function createListFromTemplate(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();

  const templateId = String(formData.get("template_id") ?? "");
  if (!templateId) return { error: "Missing template." };

  const { data: template } = await supabase
    .from("grocery_lists")
    .select("name")
    .eq("id", templateId)
    .eq("is_template", true)
    .single();

  if (!template) return { error: "Template not found." };

  const name = String(formData.get("name") ?? "").trim() || template.name;

  const { data: list, error } = await supabase
    .from("grocery_lists")
    .insert({ user_id: user.id, name })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await copyItems(templateId, list.id);
  revalidatePath("/lists");
  revalidatePath("/");
  return {};
}

export async function deleteTemplate(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase
    .from("grocery_lists")
    .delete()
    .eq("id", id)
    .eq("is_template", true);

  revalidatePath("/lists");
  revalidatePath("/");
}