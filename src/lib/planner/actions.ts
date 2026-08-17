"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/user";
import type { Recurrence } from "./types";

export type ActionResult = { error?: string };

const RECURRENCE: Recurrence[] = ["daily", "weekly", "monthly", "yearly"];

function parseRecurrence(value: FormDataEntryValue | null): Recurrence | null {
  const raw = String(value ?? "");
  return (RECURRENCE as string[]).includes(raw) ? (raw as Recurrence) : null;
}

export async function createTask(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { error: "A task needs a title." };

  const dueDate = String(formData.get("due_date") ?? "").trim() || null;
  const dueTime = String(formData.get("due_time") ?? "").trim() || null;
  const recurrence = parseRecurrence(formData.get("recurrence"));

  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    title,
    due_date: dueDate,
    due_time: dueTime,
    recurrence,
  });

  if (error) return { error: error.message };
  revalidatePath("/planner");
  revalidatePath("/");
  return {};
}

export async function updateTask(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!id || !title) return;

  await supabase
    .from("tasks")
    .update({
      title,
      due_date: String(formData.get("due_date") ?? "").trim() || null,
      due_time: String(formData.get("due_time") ?? "").trim() || null,
      recurrence: parseRecurrence(formData.get("recurrence")),
    })
    .eq("id", id);

  revalidatePath("/planner");
  revalidatePath("/");
}

export async function toggleTask(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  const completed = formData.get("completed") === "true";

  await supabase.from("tasks").update({ completed }).eq("id", id);

  revalidatePath("/planner");
  revalidatePath("/");
}

export async function deleteTask(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("tasks").delete().eq("id", id);

  revalidatePath("/planner");
  revalidatePath("/");
}

export async function createEvent(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { error: "An event needs a title." };

  const startDate = String(formData.get("start_date") ?? "").trim();
  if (!startDate) return { error: "An event needs a start date." };
  const startTime = String(formData.get("start_time") ?? "").trim();

  const startIso = new Date(
    `${startDate}T${startTime || "00:00:00"}`
  ).toISOString();
  const endDate = String(formData.get("end_date") ?? "").trim();
  const endTime = String(formData.get("end_time") ?? "").trim();
  const endIso = endDate
    ? new Date(`${endDate}T${endTime || "00:00:00"}`).toISOString()
    : null;
  const location = String(formData.get("location") ?? "").trim() || null;

  const { error } = await supabase.from("events").insert({
    user_id: user.id,
    title,
    start_time: startIso,
    end_time: endIso,
    location,
  });

  if (error) return { error: error.message };
  revalidatePath("/planner");
  revalidatePath("/");
  return {};
}

export async function updateEvent(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const startDate = String(formData.get("start_date") ?? "").trim();
  const startTime = String(formData.get("start_time") ?? "").trim();
  const endDate = String(formData.get("end_date") ?? "").trim();
  const endTime = String(formData.get("end_time") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim() || null;

  await supabase
    .from("events")
    .update({
      title: String(formData.get("title") ?? "").trim(),
      start_time: startDate
        ? new Date(`${startDate}T${startTime || "00:00:00"}`).toISOString()
        : undefined,
      end_time: endDate
        ? new Date(`${endDate}T${endTime || "00:00:00"}`).toISOString()
        : null,
      location,
    })
    .eq("id", id);

  revalidatePath("/planner");
  revalidatePath("/");
}

export async function deleteEvent(formData: FormData): Promise<void> {
  const { supabase } = await requireUser();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("events").delete().eq("id", id);

  revalidatePath("/planner");
  revalidatePath("/");
}