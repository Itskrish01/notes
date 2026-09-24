"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  ArrowDownUp,
  ArrowRight,
  Archive,
  Globe2,
  Hash,
  LayoutGrid,
  List,
  PenLine,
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
import { Squiggle } from "@/components/ui/squiggle";
import { Skeleton } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";
import { deleteNotes } from "@/lib/notes-db";
import { htmlToText } from "@/lib/text";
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
    // Favorites float to the top of "All notes" when sorted by recency.
    if (view === "all" && sort === "updated" && !query) {
      sorted.sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));
    }
    return sorted;
  }, [notes, view, tagId, filterTag, query, sort, index]);

  useEffect(() => setLimit(PAGE), [view, tagId, filterTag, query, sort]);

  const activeNotes = notes.filter((n) => !n.isArchived);
  const name = firstName(user.displayName) || user.email?.split("@")[0] || "friend";

  const header = (() => {
    switch (view) {
      case "favorites":
        return { eyebrow: "Collection", title: <>Favorites.</>, sub: "The notes you keep coming back to." };
      case "published":
        return { eyebrow: "On the web", title: <>Published.</>, sub: "Notes anyone with the link can read." };
      case "archived":
        return { eyebrow: "Out of sight", title: <>Archive.</>, sub: "Archived notes stay searchable. Restore them any time." };
      case "tag":
        return {
          eyebrow: "Tag",
          title: (
            <>
              <span className="text-muted">#</span>
              {tag?.name ?? "…"}
            </>
          ),
          sub: `${visible.length} note${visible.length === 1 ? "" : "s"} tagged ${tag?.name ?? ""}`,
        };
      default:
        return {
          eyebrow: format(new Date(), "EEEE, MMMM d"),
          title: (
            <>
              <span className="text-muted">{greeting()},</span>
              <br />
              <Squiggle>{name}.</Squiggle>
            </>
          ),
          sub: null,
        };
    }
  })();

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-6 sm:px-8 lg:pt-10">
      {/* Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted">{header.eyebrow}</p>
          <h1 className="mt-3 break-words font-serif text-heading-lg">{header.title}</h1>
          {header.sub && <p className="mt-4 text-[17px] text-muted">{header.sub}</p>}
          {view === "all" && ready && (
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full border-2 border-line px-3 py-1 font-medium">
                {activeNotes.length} notes
              </span>
              <span className="rounded-full border-2 border-line px-3 py-1 font-medium">
                {activeNotes.reduce((s, n) => s + n.wordCount, 0).toLocaleString()} words
              </span>
              <span className="rounded-full border-2 border-line px-3 py-1 font-medium">{tags.length} tags</span>
            </div>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          {view === "archived" && visible.length > 0 && (
            <Button variant="danger" onClick={() => setEmptyArchive(true)}>
              <Trash2 /> Empty archive
            </Button>
          )}
          {view !== "archived" && (
            <Button
              variant="primary"
              size="lg"
              onClick={() => newNote(view === "tag" && tagId ? { tagIds: [tagId] } : undefined)}
            >
              <PenLine /> New note
            </Button>
          )}
        </div>
      </div>

      {/* Quick capture */}
      {view === "all" && <QuickCapture onCreate={(title) => newNote({ title })} />}

      {/* Toolbar */}
      <div className="sticky top-[68px] z-20 -mx-4 mt-10 bg-canvas/90 px-4 py-3 backdrop-blur lg:top-0 sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${view === "archived" ? "archive" : "notes"}…`}
              className="h-11 w-full rounded-full border-2 border-line bg-surface pl-11 pr-10 text-[15px] placeholder:text-muted focus:outline-none focus:ring-4 focus:ring-lavender"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" className="rounded-full">
                <ArrowDownUp />
                <span className="hidden sm:inline">
                  {sort === "updated" ? "Last edited" : sort === "created" ? "Date created" : "Title"}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as NoteSort)}>
                <DropdownMenuRadioItem value="updated">Last edited</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="created">Date created</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="title">Title (A–Z)</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex rounded-full border-2 border-line bg-surface p-1">
            {(["grid", "list"] as const).map((l) => (
              <Tooltip key={l} content={l === "grid" ? "Grid" : "List"}>
                <button
                  onClick={() => setLayout(l)}
                  aria-pressed={layout === l}
                  aria-label={`${l} view`}
                  className={cn(
                    "grid size-8 place-items-center rounded-full transition-colors",
                    layout === l ? "bg-ink text-canvas" : "text-muted hover:text-ink"
                  )}
                >
                  {l === "grid" ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
                </button>
              </Tooltip>
            ))}
          </div>
        </div>

        {(view === "all" || view === "favorites" || view === "published") && tags.length > 0 && (
          <div className="no-scrollbar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1">
            <button
              onClick={() => setFilterTag(null)}
              className={cn(
                "shrink-0 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-colors",
                !filterTag ? "border-vast bg-lavender text-vast" : "border-stone hover:border-line"
              )}
            >
              Everything
            </button>
            {tags.map((t) => (
              <button
                key={t.id}
                onClick={() => setFilterTag(filterTag === t.id ? null : t.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-colors",
                  filterTag === t.id ? "border-vast bg-lavender text-vast" : "border-stone hover:border-line"
                )}
              >
                <Hash className="size-3.5 opacity-60" />
                {t.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mt-6">
        {!ready ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[250px] rounded-card" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <Empty view={view} searching={!!query || !!filterTag} onNew={() => newNote(tagId ? { tagIds: [tagId] } : undefined)} />
        ) : layout === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.slice(0, limit).map((note) => (
              <NoteCard key={note.id} note={note} tags={tags} query={query} />
            ))}
          </div>
        ) : (
          <div className="rounded-card border-2 border-line bg-surface px-2 py-1 sm:px-4">
            {visible.slice(0, limit).map((note) => (
              <NoteCard key={note.id} note={note} tags={tags} query={query} layout="list" />
            ))}
          </div>
        )}

        {visible.length > limit && (
          <div className="mt-8 flex justify-center">
            <Button variant="secondary" onClick={() => setLimit((l) => l + PAGE)}>
              Show {Math.min(PAGE, visible.length - limit)} more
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
      className="mt-10 flex flex-col gap-4 rounded-[40px] bg-chamber p-6 text-chamber-ink sm:flex-row sm:items-center sm:p-8"
    >
      <label htmlFor="quick-capture" className="shrink-0 font-serif text-[30px] leading-none">
        What&apos;s on your mind?
      </label>
      <div className="flex flex-1 gap-2">
        <input
          id="quick-capture"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Give it a title and press Enter…"
          className="h-12 min-w-0 flex-1 rounded-btn border-2 border-chamber-ink/30 bg-transparent px-4 text-[16px] text-chamber-ink placeholder:text-chamber-ink/40 focus:border-chamber-ink focus:outline-none"
        />
        <Button type="submit" variant="primary" size="md" className="h-12" aria-label="Create note">
          <ArrowRight />
        </Button>
      </div>
    </form>
  );
}

function Empty({ view, searching, onNew }: { view: NotesView; searching: boolean; onNew: () => void }) {
  if (searching) {
    return (
      <EmptyState
        icon={<Search />}
        title="No matches."
        description="Try a different word, or clear the tag filter."
      />
    );
  }
  const map = {
    all: { icon: <PenLine />, title: "Your notebook is empty.", description: "Write your first note — it autosaves as you type, and syncs everywhere." },
    favorites: { icon: <Star />, title: "No favorites yet.", description: "Star a note from its menu and it will live here." },
    published: { icon: <Globe2 />, title: "Nothing published.", description: "Open a note and choose Share to give it a public link." },
    archived: { icon: <Archive />, title: "Archive is empty.", description: "Archived notes are tucked away here, still searchable." },
    tag: { icon: <Hash />, title: "No notes with this tag.", description: "Add the tag from inside any note, or start a new one here." },
  }[view];
  return (
    <EmptyState
      {...map}
      action={
        view === "archived" ? (
          <Button asChild variant="secondary">
            <Link href="/dashboard">Back to notes</Link>
          </Button>
        ) : view === "favorites" || view === "published" ? null : (
          <Button variant="primary" onClick={onNew}>
            <PenLine /> Write a note
          </Button>
        )
      }
    />
  );
}
