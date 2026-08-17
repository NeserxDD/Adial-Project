"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/user";

export type ActionResult = { error?: string };

function parseTags(value: FormDataEntryValue | null): string[] {
  return String(value ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 12);
}

export async function createNote(): Promise<void> {
  const { supabase, user } = await requireUser();

  const { data } = await supabase
    .from("notes")
    .insert({ user_id: user.id, title: "Untitled" })
    .select("id")
    .single();

  if (data) {
    revalidatePath("/notes");
    revalidatePath("/");
    redirect(`/notes?tab=notes&note=${data.id}`);
  }
}

export async function updateNote(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase
    .from("notes")
    .update({
      title: String(formData.get("title") ?? "").trim() || "Untitled",
      body: String(formData.get("body") ?? ""),
      tags: parseTags(formData.get("tags")),
    })
    .eq("id", id);

  revalidatePath("/notes");
  revalidatePath("/");
}

export async function deleteNote(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("notes").delete().eq("id", id);
  revalidatePath("/notes");
  revalidatePath("/");
}

export async function saveJournal(formData: FormData): Promise<void> {
  const { supabase, user } = await requireUser();

  const entryDate = String(formData.get("entry_date") ?? "");
  if (!entryDate) return;

  const body = String(formData.get("body") ?? "");

  await supabase.from("journal_entries").upsert(
    { user_id: user.id, entry_date: entryDate, body },
    { onConflict: "user_id,entry_date" }
  );

  revalidatePath("/notes");
  revalidatePath("/");
}