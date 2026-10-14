"use client";

import Link from "next/link";
import { memo } from "react";
import { Globe2, Pin } from "lucide-react";
import { NoteActionsMenu } from "./note-actions";
import { tagColor } from "@/lib/tag-colors";
import { listTimestamp } from "@/lib/note-groups";
import { cn } from "@/lib/utils";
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
        <span key={t.id} className={cn("max-w-[120px] truncate rounded-full px-2 text-[11.5px] leading-[20px]", tagColor(t.id))}>
          {t.name}
        </span>
      ))}
      {tags.length > max && <span className="text-caption text-muted">+{tags.length - max}</span>}
    </>
  );
}

function resolveTags(note: Note, tags: Tag[]) {
  return note.tagIds.map((id) => tags.find((t) => t.id === id)).filter(Boolean) as Tag[];
}

/** One line in the notes list — title, time and the first line of text. */
export const NoteRow = memo(function NoteRow({
  note,
  tags,
  query = "",
  active = false,
  compact = false,
}: {
  note: Note;
  tags: Tag[];
  query?: string;
  active?: boolean;
  compact?: boolean;
}) {
  const noteTags = resolveTags(note, tags);
  const title = note.title || "Untitled";

  return (
    <div
      className={cn(
        "group relative flex items-start gap-3 px-4 transition-colors duration-150",
        compact ? "py-2.5" : "py-3.5",
        active ? "bg-active" : "hover:bg-hover"
      )}
    >
      <Link href={`/dashboard/notes/${note.id}`} className="absolute inset-0 z-0" aria-label={title} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className={cn("truncate font-semibold text-ink", compact ? "text-[14px]" : "text-[15px]", !note.title && "text-muted")}>
            {highlight(title, query)}
          </p>
          {note.isFavorite && <Pin className="size-3 shrink-0 fill-current text-ink" aria-label="Pinned" />}
          {note.isPublic && <Globe2 className="size-3 shrink-0 text-muted" aria-label="Published" />}
        </div>
        <p className={cn("mt-0.5 flex min-w-0 gap-2 text-muted", compact ? "text-[12.5px]" : "text-[13.5px]")}>
          <span className="shrink-0 tabular-nums text-text">{listTimestamp(note.updatedAt)}</span>
          <span className="truncate">
            {note.excerpt ? highlight(note.excerpt, query) : "No additional text"}
          </span>
        </p>
        {!compact && noteTags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1 md:hidden">
            <TagPills tags={noteTags} max={2} />
          </div>
        )}
      </div>
      {!compact && (
        <div className="hidden shrink-0 items-center gap-1 pt-0.5 md:flex">
          <TagPills tags={noteTags} max={2} />
        </div>
      )}
      {!compact && (
        <NoteActionsMenu
          note={note}
          className="relative z-10 -mr-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 sm:data-[state=open]:opacity-100"
        />
      )}
    </div>
  );
});

/** A sheet of paper: title, date and the opening lines of the note. */
export const NoteCard = memo(function NoteCard({ note, tags, query = "" }: { note: Note; tags: Tag[]; query?: string }) {
  const noteTags = resolveTags(note, tags);
  const title = note.title || "Untitled";

  return (
    <div className="group relative flex aspect-[4/5] flex-col overflow-hidden rounded-xl border border-line bg-surface p-4 transition-colors duration-200 hover:border-ink/40 sm:p-5">
      <Link href={`/dashboard/notes/${note.id}`} className="absolute inset-0 z-0" aria-label={title} />
      <div className="flex items-center justify-between gap-2 text-caption text-muted">
        <span className="tabular-nums">{listTimestamp(note.updatedAt)}</span>
        <span className="flex items-center gap-1">
          {note.isFavorite && <Pin className="size-3 fill-current text-ink" aria-label="Pinned" />}
          {note.isPublic && <Globe2 className="size-3" aria-label="Published" />}
          <NoteActionsMenu
            note={note}
            className="relative z-10 -my-1 -mr-1.5 size-6 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 sm:data-[state=open]:opacity-100"
          />
        </span>
      </div>
      <h3
        className={cn(
          "mt-3 line-clamp-2 text-[16px] font-semibold leading-snug tracking-[-0.015em] text-ink",
          !note.title && "text-muted"
        )}
      >
        {highlight(title, query)}
      </h3>
      <p className="relative mt-2 line-clamp-[7] flex-1 overflow-hidden text-[13px] leading-[1.6] text-body">
        {note.excerpt ? highlight(note.excerpt, query) : <span className="text-muted">Nothing written yet…</span>}
      </p>
      {noteTags.length > 0 && (
        <div className="relative mt-3 flex flex-wrap gap-1">
          <TagPills tags={noteTags} max={2} />
        </div>
      )}
    </div>
  );
});
