"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/user";
import { dateKey } from "@/lib/dates";
import type { Recurrence } from "@/lib/planner/types";

export type ActionResult = { error?: string };

const RECURRENCE: Recurrence[] = ["daily", "weekly", "monthly", "yearly"];

function parseRecurrence(value: FormDataEntryValue | null): Recurrence | null {
  const raw = String(value ?? "");
  return (RECURRENCE as string[]).includes(raw) ? (raw as Recurrence) : null;
}

function parseAmount(value: FormDataEntryValue | null): number | null {
  const n = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

export async function createTransaction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();

  const amount = parseAmount(formData.get("amount"));
  if (amount === null) return { error: "Enter a valid amount." };

  const type = String(formData.get("type") ?? "");
  if (type !== "income" && type !== "expense") {
    return { error: "Pick income or expense." };
  }

  const category = String(formData.get("category") ?? "").trim() || null;
  const description = String(formData.get("description") ?? "").trim() || null;
  const date = String(formData.get("date") ?? "").trim() || null;

  const { error } = await supabase.from("transactions").insert({
    user_id: user.id,
    amount,
    type,
    category,
    description,
    date,
  });

  if (error) return { error: error.message };
  revalidatePath("/finance");
  revalidatePath("/");
  return {};
}

export async function deleteTransaction(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("transactions").delete().eq("id", id);
  revalidatePath("/finance");
  revalidatePath("/");
}

export async function createBill(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "A bill needs a name." };

  const amount = parseAmount(formData.get("amount"));
  if (amount === null) return { error: "Enter a valid amount." };

  const dueDate = String(formData.get("due_date") ?? "").trim();
  if (!dueDate) return { error: "A bill needs a due date." };

  const { error } = await supabase.from("bills").insert({
    user_id: user.id,
    name,
    amount,
    due_date: dueDate,
    recurrence: parseRecurrence(formData.get("recurrence")),
  });

  if (error) return { error: error.message };
  revalidatePath("/finance");
  revalidatePath("/");
  return {};
}

export async function updateBill(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const name = String(formData.get("name") ?? "").trim();
  const amount = parseAmount(formData.get("amount"));
  const dueDate = String(formData.get("due_date") ?? "").trim();

  await supabase
    .from("bills")
    .update({
      name: name || undefined,
      amount: amount ?? undefined,
      due_date: dueDate || undefined,
      recurrence: parseRecurrence(formData.get("recurrence")),
    })
    .eq("id", id);

  revalidatePath("/finance");
  revalidatePath("/");
}

export async function toggleBillPaid(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  const paid = formData.get("paid") === "true";

  await supabase.from("bills").update({ paid }).eq("id", id);
  revalidatePath("/finance");
  revalidatePath("/");
}

export async function payBill(formData: FormData): Promise<void> {
  const { supabase, user } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const { data: bill } = await supabase
    .from("bills")
    .select("id, name, amount")
    .eq("id", id)
    .single();

  if (!bill) return;

  await supabase.from("transactions").insert({
    user_id: user.id,
    amount: bill.amount,
    type: "expense",
    category: "Bills",
    description: bill.name,
    date: dateKey(new Date()),
  });

  await supabase.from("bills").update({ paid: true }).eq("id", id);
  revalidatePath("/finance");
  revalidatePath("/");
}

export async function deleteBill(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("bills").delete().eq("id", id);
  revalidatePath("/finance");
  revalidatePath("/");
}