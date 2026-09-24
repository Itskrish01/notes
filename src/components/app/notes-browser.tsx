"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Archive,
  ArrowDownUp,
  ArrowRight,
  Globe2,
  Hash,
  LayoutGrid,
  List,
  PenLine,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/providers/workspace-provider";
import { useShell } from "./shell-context";
import { NoteCard } from "./note-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HighlightPill } from "@/components/ui/marks";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteNotes } from "@/lib/notes-db";
import { htmlToText } from "@/lib/text";
import { tagColor } from "@/lib/tag-colors";
import { cn, firstName, greeting } from "@/lib/utils";
import type { Note, NoteSort } from "@/lib/types";

export type NotesView = "all" | "favorites" | "published" | "archived" | "tag";

const PAGE = 60;

function usePersistentState<T extends string>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) setValue(stored as T);
    } catch {}
  }, [key]);
  const update = (v: T) => {
    setValue(v);
    try {
      localStorage.setItem(key, v);
    } catch {}
  };
  return [value, update] as const;
}

export function NotesBrowser({ view, tagId }: { view: NotesView; tagId?: string }) {
  const { notes, tags, ready, user } = useWorkspace();
  const { newNote } = useShell();
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState<string | null>(null);
  const [sort, setSort] = usePersistentState<NoteSort>("notes.sort", "updated");
  const [layout, setLayout] = usePersistentState<"grid" | "list">("notes.layout", "grid");
  const [limit, setLimit] = useState(PAGE);
  const [emptyArchive, setEmptyArchive] = useState(false);
  const query = useDeferredValue(search.trim().toLowerCase());

  const tag = tagId ? tags.find((t) => t.id === tagId) : undefined;

  // Plain-text search index, rebuilt only when notes change.
  const index = useMemo(
    () => new Map(notes.map((n) => [n.id, `${n.title}\n${htmlToText(n.content)}`.toLowerCase()])),
    [notes]
  );

  const visible = useMemo(() => {
    let list: Note[] = notes.filter((n) => (view === "archived" ? n.isArchived : !n.isArchived));
    if (view === "favorites") list = list.filter((n) => n.isFavorite);
    if (view === "published") list = list.filter((n) => n.isPublic);
    if (view === "tag" && tagId) list = list.filter((n) => n.tagIds.includes(tagId));
    if (filterTag) list = list.filter((n) => n.tagIds.includes(filterTag));
    if (query) list = list.filter((n) => index.get(n.id)?.includes(query));
    const sorted = [...list];
    if (sort === "title") sorted.sort((a, b) => (a.title || "~").localeCompare(b.title || "~"));
    else if (sort === "created") sorted.sort((a, b) => b.createdAt - a.createdAt);
    else sorted.sort((a, b) => b.updatedAt - a.updatedAt);
    return sorted;
  }, [notes, view, tagId, filterTag, query, sort, index]);

  useEffect(() => setLimit(PAGE), [view, tagId, filterTag, query, sort]);

  const activeNotes = notes.filter((n) => !n.isArchived);
  const recent = useMemo(
    () =>
      notes
        .filter((n) => !n.isArchived)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 4),
    [notes]
  );
  const name = firstName(user.displayName) || user.email?.split("@")[0] || "friend";

  const header = (() => {
    switch (view) {
      case "favorites":
        return { icon: "⭐", title: "Favorites", sub: "The notes you keep coming back to." };
      case "published":
        return { icon: "🌐", title: "Published", sub: "Notes anyone with the link can read." };
      case "archived":
        return { icon: "🗄️", title: "Archive", sub: "Archived notes stay searchable. Restore them any time." };
      case "tag":
        return {
          icon: "🏷️",
          title: tag?.name ?? "…",
          sub: `${visible.length} note${visible.length === 1 ? "" : "s"} with this tag`,
        };
      default:
        return null;
    }
  })();

  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-24 pt-8 sm:px-10 lg:pt-14">
      {/* Header */}
      {view === "all" ? (
        <div>
          <p className="text-sm text-ink/45">{format(new Date(), "EEEE, MMMM d")}</p>
          <h1 className="mt-2 text-heading font-bold">
            {greeting()}, <HighlightPill>{name}</HighlightPill>
          </h1>
          {ready && (
            <p className="mt-3 text-[15px] text-body">
              {activeNotes.length} notes · {activeNotes.reduce((s, n) => s + n.wordCount, 0).toLocaleString()} words ·{" "}
              {tags.length} tags
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[40px] leading-none">{header?.icon}</p>
            <h1 className="mt-3 flex items-center gap-3 break-words text-heading font-bold">
              {view === "tag" && tag ? (
                <span className={cn("rounded-md px-2", tagColor(tag.id))}>{tag.name}</span>
              ) : (
                header?.title
              )}
            </h1>
            <p className="mt-2 text-[15px] text-body">{header?.sub}</p>
          </div>
          {view === "archived" && visible.length > 0 && (
            <Button variant="danger" size="sm" onClick={() => setEmptyArchive(true)}>
              <Trash2 /> Empty archive
            </Button>
          )}
        </div>
      )}

      {/* Quick capture + recents */}
      {view === "all" && ready && (
        <>
          <QuickCapture onCreate={(title) => newNote({ title })} />
          {recent.length > 0 && !query && (
            <div className="mt-8">
              <p className="mb-2 text-sm font-medium text-ink/50">Jump back in</p>
              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {recent.map((n) => (
                  <Link
                    key={n.id}
                    href={`/dashboard/notes/${n.id}`}
                    className="flex w-[180px] shrink-0 flex-col rounded-xl border border-line bg-surface p-3 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-strong"
                  >
                    <span className="text-[22px] leading-none">📄</span>
                    <span className="mt-3 line-clamp-2 text-sm font-semibold leading-snug">{n.title || "Untitled"}</span>
                    <span className="mt-auto pt-2 text-caption text-ink/40">{format(new Date(n.updatedAt), "MMM d")}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Database-style toolbar */}
      <div className="sticky top-12 z-20 -mx-4 mt-10 border-b border-line bg-canvas/95 px-4 backdrop-blur sm:-mx-10 sm:px-10 lg:top-0">
        <div className="flex items-center gap-1">
          {(["grid", "list"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLayout(l)}
              aria-pressed={layout === l}
              className={cn(
                "relative flex h-10 items-center gap-1.5 px-2 text-sm font-medium transition-colors duration-150",
                layout === l ? "text-ink after:absolute after:inset-x-1 after:bottom-[-1px] after:h-0.5 after:rounded-full after:bg-ink" : "text-ink/45 hover:text-ink/80"
              )}
            >
              {l === "grid" ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
              {l === "grid" ? "Gallery" : "List"}
            </button>
          ))}

          <div className="ml-auto flex items-center gap-1 py-1.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                aria-label="Search notes"
                className="h-8 w-8 rounded-md bg-transparent pl-8 pr-2 text-sm transition-[width,background-color] duration-200 placeholder:text-transparent hover:bg-hover focus:w-40 focus:bg-hover focus:pr-7 focus:outline-none focus:placeholder:text-ink/40 sm:w-36 sm:pr-7 sm:placeholder:text-ink/40 sm:focus:w-56"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-1 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-ink/40 hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="muted" size="sm" aria-label="Sort">
                  <ArrowDownUp />
                  <span className="hidden sm:inline">Sort</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as NoteSort)}>
                  <DropdownMenuRadioItem value="updated">Last edited</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="created">Date created</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="title">Title (A–Z)</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            {view !== "archived" && (
              <Button
                variant="primary"
                size="sm"
                className="ml-1 hidden sm:inline-flex"
                onClick={() => newNote(view === "tag" && tagId ? { tagIds: [tagId] } : undefined)}
              >
                <Plus /> New
              </Button>
            )}
          </div>
        </div>

        {(view === "all" || view === "favorites" || view === "published") && tags.length > 0 && (
          <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-2">
            <button
              onClick={() => setFilterTag(null)}
              className={cn(
                "h-7 shrink-0 rounded-full px-3 text-[13px] font-medium transition-colors duration-150",
                !filterTag ? "bg-primary-tint text-primary" : "text-ink/55 hover:bg-hover"
              )}
            >
              All tags
            </button>
            {tags.map((t) => (
              <button
                key={t.id}
                onClick={() => setFilterTag(filterTag === t.id ? null : t.id)}
                className={cn(
                  "flex h-7 shrink-0 items-center gap-1 rounded-full px-3 text-[13px] font-medium transition-colors duration-150",
                  filterTag === t.id ? tagColor(t.id) : "text-ink/55 hover:bg-hover"
                )}
              >
                <Hash className="size-3 opacity-60" />
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mt-5">
        {!ready ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[228px] rounded-xl" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <Empty view={view} searching={!!query || !!filterTag} onNew={() => newNote(tagId ? { tagIds: [tagId] } : undefined)} />
        ) : layout === "grid" ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visible.slice(0, limit).map((note) => (
              <NoteCard key={note.id} note={note} tags={tags} query={query} />
            ))}
          </div>
        ) : (
          <div className="border-t border-line">
            {visible.slice(0, limit).map((note) => (
              <NoteCard key={note.id} note={note} tags={tags} query={query} layout="list" />
            ))}
          </div>
        )}

        {visible.length > limit && (
          <div className="mt-6 flex justify-center">
            <Button variant="ghost" onClick={() => setLimit((l) => l + PAGE)}>
              Load {Math.min(PAGE, visible.length - limit)} more
            </Button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={emptyArchive}
        onOpenChange={setEmptyArchive}
        title="Empty the archive?"
        description={`${visible.length} archived note${visible.length === 1 ? "" : "s"} will be permanently deleted. This can't be undone.`}
        confirmLabel="Delete all"
        destructive
        onConfirm={async () => {
          await deleteNotes(visible.map((n) => n.id));
          toast.success("Archive emptied");
        }}
      />
    </div>
  );
}

function QuickCapture({ onCreate }: { onCreate: (title: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onCreate(value.trim());
        setValue("");
      }}
      className="mt-8 flex items-center gap-2 rounded-xl border border-line bg-surface py-1.5 pl-4 pr-1.5 transition-[border-color,box-shadow] duration-200 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15"
    >
      <PenLine className="size-4 shrink-0 text-ink/40" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Write a quick note — give it a title and press Enter"
        aria-label="Quick note title"
        className="h-9 min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-ink/40 focus:outline-none"
      />
      <Button type="submit" variant={value.trim() ? "primary" : "ghost"} size="sm" aria-label="Create note">
        <ArrowRight />
      </Button>
    </form>
  );
}

function Empty({ view, searching, onNew }: { view: NotesView; searching: boolean; onNew: () => void }) {
  if (searching) {
    return <EmptyState icon={<Search />} character={4} title="No matches" description="Try a different word, or clear the tag filter." />;
  }
  const map = {
    all: { icon: <PenLine />, character: 0, title: "Your notebook is empty", description: "Write your first note — it autosaves as you type and syncs everywhere." },
    favorites: { icon: <Star />, character: 2, title: "No favorites yet", description: "Star a note from its ••• menu and it will live here." },
    published: { icon: <Globe2 />, character: 5, title: "Nothing published", description: "Open a note and choose Share to give it a public link." },
    archived: { icon: <Archive />, character: 3, title: "Archive is empty", description: "Archived notes are tucked away here, still searchable." },
    tag: { icon: <Hash />, character: 1, title: "No notes with this tag", description: "Add the tag from inside any note, or start a new one here." },
  }[view];
  return (
    <EmptyState
      {...map}
      action={
        view === "archived" ? (
          <Button asChild variant="tint">
            <Link href="/dashboard">Back to notes</Link>
          </Button>
        ) : view === "favorites" || view === "published" ? null : (
          <Button variant="primary" onClick={onNew}>
            <Plus /> New note
          </Button>
        )
      }
    />
  );
}
