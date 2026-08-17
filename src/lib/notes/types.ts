export interface Note {
  id: string;
  title: string;
  body: string | null;
  tags: string[];
  updated_at: string;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  entry_date: string;
  body: string;
  updated_at: string;
}

export const JOURNAL_PROMPTS = [
  "What's the one thing that made today good?",
  "What are you looking forward to?",
  "What drained your energy today?",
  "What did you learn today?",
  "Who made your day better?",
  "What would you do differently?",
  "What are you grateful for right now?",
  "What is one small win from today?",
  "How did you take care of yourself today?",
  "What is on your mind that you haven't said out loud?",
];

export function promptForDate(d: Date): string {
  const start = new Date(d.getFullYear(), 0, 0);
  const day = Math.floor(
    (d.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  return JOURNAL_PROMPTS[day % JOURNAL_PROMPTS.length];
}