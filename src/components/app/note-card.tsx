"use client";

import Link from "next/link";
import { memo } from "react";
import { FileText, Globe2, Star } from "lucide-react";
import { NoteActionsMenu } from "./note-actions";
import { tagColor } from "@/lib/tag-colors";
import { cn, relativeTime } from "@/lib/utils";
import type { Note, Tag } from "@/lib/types";

function highlight(text: string, query: string) {
  if (!query) return text;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-[#fbf3db] px-0.5 text-inherit dark:bg-[rgba(255,212,0,0.2)]">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

function TagPills({ tags, max = 3 }: { tags: Tag[]; max?: number }) {
  return (
    <>
      {tags.slice(0, max).map((t) => (
        <span key={t.id} className={cn("max-w-[140px] truncate rounded px-1.5 text-[12px] leading-5", tagColor(t.id))}>
          {t.name}
        </span>
      ))}
      {tags.length > max && <span className="text-caption text-ink/40">+{tags.length - max}</span>}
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
  const noteTags = note.tagIds.map((id) => tags.find((t) => t.id === id)).filter(Boolean) as Tag[];
  const title = note.title || "Untitled";

  if (layout === "list") {
    return (
      <div className="group relative flex h-11 items-center gap-3 border-b border-line px-2 text-sm transition-colors duration-150 last:border-b-0 hover:bg-hover">
        <Link href={`/dashboard/notes/${note.id}`} className="absolute inset-0 z-0" aria-label={title} />
        <FileText className="size-4 shrink-0 text-ink/40" />
        <p className={cn("min-w-0 flex-1 truncate font-medium", !note.title && "text-ink/45")}>{highlight(title, query)}</p>
        {note.isFavorite && <Star className="size-3.5 shrink-0 fill-marigold text-marigold" />}
        {note.isPublic && <Globe2 className="size-3.5 shrink-0 text-primary" />}
        <div className="hidden w-56 shrink-0 items-center gap-1 overflow-hidden md:flex">
          <TagPills tags={noteTags} max={2} />
        </div>
        <span className="hidden w-24 shrink-0 text-right text-caption text-ink/45 sm:block">{relativeTime(note.updatedAt)}</span>
        <NoteActionsMenu note={note} className="relative z-10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100" />
      </div>
    );
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-strong">
      <Link href={`/dashboard/notes/${note.id}`} className="absolute inset-0 z-0" aria-label={title} />

      <div className="relative h-[124px] overflow-hidden bg-canvas/70 px-4 pt-4">
        <p className="line-clamp-5 text-[12.5px] leading-[1.55] text-body">
          {note.excerpt ? highlight(note.excerpt, query) : <span className="italic text-ink/35">Nothing written yet…</span>}
        </p>
        <div className="absolute right-2 top-2 z-10 flex items-center gap-0.5 rounded-md bg-surface opacity-100 shadow-float sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 has-[[data-state=open]]:opacity-100">
          <NoteActionsMenu note={note} className="size-7" />
        </div>
      </div>

      <div className="flex flex-1 flex-col border-t border-line p-4">
        <div className="flex items-start gap-2">
          <FileText className="mt-0.5 size-4 shrink-0 text-ink/40" />
          <h3 className={cn("line-clamp-2 text-[15px] font-semibold leading-snug", !note.title && "text-ink/45")}>
            {highlight(title, query)}
          </h3>
          <span className="ml-auto flex shrink-0 items-center gap-1 pt-0.5">
            {note.isPublic && <Globe2 className="size-3.5 text-primary" aria-label="Published" />}
            {note.isFavorite && <Star className="size-3.5 fill-marigold text-marigold" aria-label="Favorite" />}
          </span>
        </div>
        {noteTags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            <TagPills tags={noteTags} />
          </div>
        )}
        <p className="mt-auto pt-3 text-caption text-ink/40">
          {relativeTime(note.updatedAt)}
          {note.wordCount > 0 && ` · ${note.wordCount.toLocaleString()} words`}
        </p>
      </div>
    </div>
  );
});
