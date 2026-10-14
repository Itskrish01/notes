import { format, isThisYear, startOfDay, subDays } from "date-fns";
import type { Note } from "@/lib/types";

export interface NoteGroup {
  key: string;
  label: string;
  notes: Note[];
}

/**
 * Buckets notes the way a notes app does: Pinned first, then Today,
 * Yesterday, Previous 7 days, Previous 30 days and one bucket per month.
 * Input order is preserved inside each bucket.
 */
export function groupNotesByDate(
  notes: Note[],
  { field = "updatedAt", pinFavorites = false }: { field?: "updatedAt" | "createdAt"; pinFavorites?: boolean } = {}
): NoteGroup[] {
  const today = startOfDay(new Date()).getTime();
  const yesterday = subDays(today, 1).getTime();
  const week = subDays(today, 7).getTime();
  const month = subDays(today, 30).getTime();

  const groups = new Map<string, NoteGroup>();
  const push = (key: string, label: string, note: Note) => {
    let g = groups.get(key);
    if (!g) {
      g = { key, label, notes: [] };
      groups.set(key, g);
    }
    g.notes.push(note);
  };

  for (const note of notes) {
    if (pinFavorites && note.isFavorite) {
      push("pinned", "Pinned", note);
      continue;
    }
    const t = note[field];
    if (t >= today) push("today", "Today", note);
    else if (t >= yesterday) push("yesterday", "Yesterday", note);
    else if (t >= week) push("week", "Previous 7 days", note);
    else if (t >= month) push("month", "Previous 30 days", note);
    else {
      const d = new Date(t);
      push(format(d, "yyyy-MM"), isThisYear(d) ? format(d, "MMMM") : format(d, "MMMM yyyy"), note);
    }
  }

  const order = ["pinned", "today", "yesterday", "week", "month"];
  return [...groups.values()].sort((a, b) => {
    const ia = order.indexOf(a.key);
    const ib = order.indexOf(b.key);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return b.key.localeCompare(a.key);
  });
}

/** Short timestamp for list rows: time today, weekday this week, else a date. */
export function listTimestamp(t: number) {
  const d = new Date(t);
  const today = startOfDay(new Date()).getTime();
  if (t >= today) return format(d, "h:mm a");
  if (t >= subDays(today, 6).getTime()) return format(d, "EEEE");
  return isThisYear(d) ? format(d, "MMM d") : format(d, "MMM d, yyyy");
}
