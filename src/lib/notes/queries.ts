import { requireUser } from "@/lib/supabase/user";
import type { JournalEntry, Note } from "./types";

export async function getNotes(): Promise<Note[]> {
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Note[];
}

export async function getJournalEntry(date: string): Promise<JournalEntry | null> {
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("user_id", user.id)
    .eq("entry_date", date)
    .maybeSingle();

  if (error) throw error;
  return (data as JournalEntry) ?? null;
}

export async function getRecentJournalEntries(
  limit = 30
): Promise<JournalEntry[]> {
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .order("entry_date", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as JournalEntry[];
}