"use client";

import Link from "next/link";
import { memo } from "react";
import { Globe2, Star } from "lucide-react";
import { NoteActionsMenu } from "./note-actions";
import { cn, relativeTime } from "@/lib/utils";
import type { Note, Tag } from "@/lib/types";

function highlight(text: string, query: string) {
  if (!query) return text;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[4px] bg-lavender px-0.5 text-vast">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

export const NoteCard = memo(function NoteCard({
  note,
  tags,
  query = "",
  layout = "grid",
}: {
  note: Note;
  tags: Tag[];
  query?: string;
  layout?: "grid" | "list";
}) {
  const noteTags = note.tagIds
    .map((id) => tags.find((t) => t.id === id))
    .filter(Boolean) as Tag[];
  const featured = note.isFavorite && !note.isArchived;

  if (layout === "list") {
    return (
      <div className="group relative flex items-center gap-4 border-b-2 border-stone px-2 py-4 transition-colors last:border-b-0 hover:bg-sunken sm:px-4">
        <Link href={`/dashboard/notes/${note.id}`} className="absolute inset-0 z-0" aria-label={note.title || "Untitled"} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {note.isFavorite && <Star className="size-4 shrink-0 fill-ember text-ember" />}
            <p className="truncate font-serif text-[24px] leading-tight">
              {highlight(note.title || "Untitled", query)}
            </p>
          </div>
          <p className="mt-0.5 truncate text-[15px] text-muted">{highlight(note.excerpt || "Empty note", query)}</p>
        </div>
        <div className="hidden shrink-0 items-center gap-1.5 md:flex">
          {noteTags.slice(0, 2).map((t) => (
            <span key={t.id} className="rounded-[8px] bg-ink px-2.5 py-1 text-[12px] font-medium text-canvas">
              {t.name}
            </span>
          ))}
          {note.isPublic && <Globe2 className="size-4 text-forest" />}
        </div>
        <span className="hidden w-24 shrink-0 text-right text-sm text-muted sm:block">{relativeTime(note.updatedAt)}</span>
        <NoteActionsMenu note={note} className="relative z-10 opacity-60 group-hover:opacity-100" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex min-h-[250px] flex-col rounded-card border-2 p-6 transition-[transform,background-color] duration-200 hover:-translate-y-1",
        featured ? "border-vast bg-lavender text-vast" : "border-line bg-surface hover:bg-sunken"
      )}
    >
      <Link href={`/dashboard/notes/${note.id}`} className="absolute inset-0 z-0 rounded-card" aria-label={note.title || "Untitled"} />

      <div className="flex items-start justify-between gap-3">
        <p className={cn("text-[13px] font-medium", featured ? "text-vast/60" : "text-muted")}>
          {relativeTime(note.updatedAt)}
        </p>
        <div className="relative z-10 -mr-2 -mt-2 flex items-center">
          {note.isPublic && (
            <span className="grid size-9 place-items-center" title="Published">
              <Globe2 className={cn("size-4", featured ? "text-forest" : "text-forest dark:text-lavender")} />
            </span>
          )}
          {note.isFavorite && (
            <span className="grid size-9 place-items-center" title="Favorite">
              <Star className="size-4 fill-ember text-ember" />
            </span>
          )}
          <NoteActionsMenu note={note} className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 data-[state=open]:opacity-100" />
        </div>
      </div>

      <h3 className="mt-4 line-clamp-3 font-serif text-[30px] leading-[1] tracking-[-0.02em]">
        {highlight(note.title || "Untitled", query)}
      </h3>
      <p className={cn("mt-3 line-clamp-4 text-[15px] leading-snug", featured ? "text-vast/70" : "text-ink-soft/80")}>
        {note.excerpt ? highlight(note.excerpt, query) : <span className="italic opacity-60">Nothing written yet.</span>}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-6">
        {noteTags.slice(0, 3).map((t) => (
          <span
            key={t.id}
            className={cn(
              "rounded-[8px] px-2.5 py-1 text-[12px] font-medium",
              featured ? "bg-vast text-cream" : "bg-ink text-canvas"
            )}
          >
            {t.name}
          </span>
        ))}
        {noteTags.length > 3 && <span className="text-[12px] opacity-60">+{noteTags.length - 3}</span>}
        {note.wordCount > 0 && (
          <span className={cn("ml-auto text-[12px]", featured ? "text-vast/50" : "text-muted")}>
            {note.wordCount.toLocaleString()} words
          </span>
        )}
      </div>
    </div>
  );
});
