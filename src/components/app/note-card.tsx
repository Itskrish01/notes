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
      <mark className="rounded-[3px] bg-[var(--mark)] px-0.5 text-inherit">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  );
}

function TagPills({ tags, max = 3 }: { tags: Tag[]; max?: number }) {
  return (
    <>
      {tags.slice(0, max).map((t) => (
        <span key={t.id} className={cn("max-w-[140px] truncate rounded-full px-2 text-[11.5px] leading-[22px]", tagColor(t.id))}>
          {t.name}
        </span>
      ))}
      {tags.length > max && <span className="text-caption text-muted">+{tags.length - max}</span>}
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
      <div className="group relative flex h-12 items-center gap-3 border-b border-line px-4 text-sm transition-colors duration-150 last:border-b-0 hover:bg-primary-tint/50">
        <Link href={`/dashboard/notes/${note.id}`} className="absolute inset-0 z-0" aria-label={title} />
        <FileText className="size-4 shrink-0 text-muted" />
        <p className={cn("min-w-0 flex-1 truncate font-medium text-ink", !note.title && "text-muted")}>{highlight(title, query)}</p>
        {note.isFavorite && <Star className="size-3.5 shrink-0 fill-amber text-amber" />}
        {note.isPublic && <Globe2 className="size-3.5 shrink-0 text-primary" />}
        <div className="hidden w-56 shrink-0 items-center gap-1 overflow-hidden md:flex">
          <TagPills tags={noteTags} max={2} />
        </div>
        <span className="hidden w-24 shrink-0 text-right font-mono text-[11px] text-muted sm:block">{relativeTime(note.updatedAt)}</span>
        <NoteActionsMenu note={note} className="relative z-10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100" />
      </div>
    );
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow">
      <Link href={`/dashboard/notes/${note.id}`} className="absolute inset-0 z-0" aria-label={title} />

      <div className="relative m-1.5 mb-0 h-[118px] overflow-hidden rounded-xl bg-[linear-gradient(180deg,var(--wash),var(--canvas))] px-4 pt-4">
        <p className="line-clamp-5 text-[12.5px] leading-[1.55] text-body">
          {note.excerpt ? highlight(note.excerpt, query) : <span className="italic text-muted">Nothing written yet…</span>}
        </p>
        <div className="absolute right-2 top-2 z-10 flex items-center gap-0.5 rounded-full bg-surface opacity-100 shadow-float sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 has-[[data-state=open]]:opacity-100">
          <NoteActionsMenu note={note} className="size-7" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-2">
          <FileText className="mt-0.5 size-4 shrink-0 text-muted" />
          <h3 className={cn("line-clamp-2 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink", !note.title && "text-muted")}>
            {highlight(title, query)}
          </h3>
          <span className="ml-auto flex shrink-0 items-center gap-1 pt-0.5">
            {note.isPublic && <Globe2 className="size-3.5 text-primary" aria-label="Published" />}
            {note.isFavorite && <Star className="size-3.5 fill-amber text-amber" aria-label="Favorite" />}
          </span>
        </div>
        {noteTags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            <TagPills tags={noteTags} />
          </div>
        )}
        <p className="mt-auto flex items-center gap-2 pt-3.5 text-caption text-muted">
          <span className="rounded-full bg-fog px-2 py-0.5 font-mono text-[10.5px]">{relativeTime(note.updatedAt)}</span>
          {note.wordCount > 0 && <span>{note.wordCount.toLocaleString()} words</span>}
        </p>
      </div>
    </div>
  );
});
