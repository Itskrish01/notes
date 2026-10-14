"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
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
  Pin,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/providers/workspace-provider";
import { useShell } from "./shell-context";
import { NoteCard, NoteRow } from "./note-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import { groupNotesByDate } from "@/lib/note-groups";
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
  const [layout, setLayout] = usePersistentState<"grid" | "list">("notes.view", "list");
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

  const name = firstName(user.displayName) || user.email?.split("@")[0] || "friend";
  const groups = useMemo(
    () =>
      sort === "title"
        ? [{ key: "all", label: "A–Z", notes: visible.slice(0, limit) }]
        : layout === "grid"
          ? splitPinned(visible.slice(0, limit), view !== "favorites")
          : groupNotesByDate(visible.slice(0, limit), {
              field: sort === "created" ? "createdAt" : "updatedAt",
              pinFavorites: view !== "favorites",
            }),
    [visible, limit, sort, view, layout]
  );

  const header = (() => {
    switch (view) {
      case "favorites":
        return { title: "Pinned", sub: "Notes you keep at the top." };
      case "published":
        return { title: "Published", sub: "Notes anyone with the link can read." };
      case "archived":
        return { title: "Archive", sub: "Tucked away but still searchable. Restore any time." };
      case "tag":
        return { title: tag ? `#${tag.name}` : "…", sub: "Notes with this tag." };
      default:
        return { title: "Notes", sub: `${greeting()}, ${name}.` };
    }
  })();

  const canCreate = view !== "archived";
  const create = () => newNote(view === "tag" && tagId ? { tagIds: [tagId] } : undefined);

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 pb-24 pt-6 sm:px-8 lg:pt-12">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] text-muted">{header.sub}</p>
          <h1 className="mt-1 flex items-baseline gap-3 truncate text-[32px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[40px]">
            {header.title}
            {ready && <span className="text-[15px] font-medium tracking-normal text-muted tabular-nums">{visible.length}</span>}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {view === "archived" && visible.length > 0 && (
            <Button variant="danger" size="sm" onClick={() => setEmptyArchive(true)}>
              <Trash2 /> <span className="hidden sm:inline">Empty archive</span>
            </Button>
          )}
          {canCreate && (
            <Button variant="solid" size="sm" className="h-9 px-4" onClick={create}>
              <Plus /> <span className="hidden sm:inline">New note</span>
            </Button>
          )}
        </div>
      </div>

      {/* Quick capture */}
      {view === "all" && ready && <QuickCapture onCreate={(title) => newNote({ title })} />}

      {/* Toolbar */}
      <div className="sticky top-14 z-20 -mx-4 mt-6 border-b border-line bg-canvas/90 px-4 py-2.5 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:top-0">
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes"
              aria-label="Search notes"
              className="h-9 w-full rounded-full border border-line bg-surface pl-9 pr-8 text-sm transition-colors placeholder:text-muted focus:border-ink focus:outline-none"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-1.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <div className="flex shrink-0 rounded-full border border-line bg-surface p-0.5">
            {(["list", "grid"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLayout(l)}
                aria-pressed={layout === l}
                aria-label={l === "grid" ? "Cards" : "List"}
                className={cn(
                  "grid h-8 w-9 place-items-center rounded-full transition-colors duration-150",
                  layout === l ? "bg-ink text-canvas" : "text-muted hover:text-ink"
                )}
              >
                {l === "grid" ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
              </button>
            ))}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="size-9 shrink-0" aria-label="Sort">
                <ArrowDownUp />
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
        </div>

        {(view === "all" || view === "favorites" || view === "published") && tags.length > 0 && (
          <div className="no-scrollbar -mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1">
            <button
              onClick={() => setFilterTag(null)}
              className={cn(
                "h-7 shrink-0 rounded-full border px-3 text-[12.5px] font-medium transition-colors duration-150",
                !filterTag ? "border-ink bg-ink text-canvas" : "border-line bg-surface text-body hover:border-line-strong"
              )}
            >
              All
            </button>
            {tags.map((t) => (
              <button
                key={t.id}
                onClick={() => setFilterTag(filterTag === t.id ? null : t.id)}
                className={cn(
                  "flex h-7 shrink-0 items-center gap-1 rounded-full border px-3 text-[12.5px] font-medium transition-colors duration-150",
                  filterTag === t.id ? "border-ink bg-ink text-canvas" : "border-line bg-surface text-body hover:border-line-strong"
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
      <div className="mt-6">
        {!ready ? (
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="border-b border-line px-4 py-3.5 last:border-0">
                <Skeleton className="h-4 w-1/3 rounded-md" />
                <Skeleton className="mt-2 h-3 w-2/3 rounded-md" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <Empty view={view} searching={!!query || !!filterTag} onNew={create} />
        ) : (
          <div className="space-y-8">
            {groups.map((g) => (
              <section key={g.key} aria-label={g.label}>
                <h2 className="mb-2 flex items-center gap-2 px-1 text-[13px] font-semibold text-ink">
                  {g.key === "pinned" && <Pin className="size-3.5 fill-current" />}
                  {g.label}
                  <span className="font-normal text-muted tabular-nums">{g.notes.length}</span>
                </h2>
                {layout === "grid" ? (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                    {g.notes.map((note) => (
                      <NoteCard key={note.id} note={note} tags={tags} query={query} />
                    ))}
                  </div>
                ) : (
                  <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                    {g.notes.map((note) => (
                      <NoteRow key={note.id} note={note} tags={tags} query={query} />
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        {visible.length > limit && (
          <div className="mt-6 flex justify-center">
            <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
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

/** Cards read best in one flowing grid, with pinned notes lifted above. */
function splitPinned(notes: Note[], pin: boolean) {
  const pinned = pin ? notes.filter((n) => n.isFavorite) : [];
  const rest = pin ? notes.filter((n) => !n.isFavorite) : notes;
  return [
    ...(pinned.length ? [{ key: "pinned", label: "Pinned", notes: pinned }] : []),
    ...(rest.length ? [{ key: "notes", label: pinned.length ? "Notes" : "All notes", notes: rest }] : []),
  ];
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
      className="mt-6 flex items-center gap-2 rounded-xl border border-dashed border-line-strong bg-surface py-1.5 pl-4 pr-1.5 transition-colors duration-200 focus-within:border-solid focus-within:border-ink"
    >
      <PenLine className="size-4 shrink-0 text-muted" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type a title and press Enter"
        aria-label="Quick note title"
        className="h-9 min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-muted focus:outline-none"
      />
      <Button type="submit" variant={value.trim() ? "solid" : "ghost"} size="icon" className="size-8" aria-label="Create note">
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
    favorites: { icon: <Pin />, character: 2, title: "Nothing pinned", description: "Pin a note from its ••• menu to keep it at the top." },
    published: { icon: <Globe2 />, character: 5, title: "Nothing published", description: "Open a note and choose Share to give it a public link." },
    archived: { icon: <Archive />, character: 3, title: "Archive is empty", description: "Archived notes are tucked away here, still searchable." },
    tag: { icon: <Hash />, character: 1, title: "No notes with this tag", description: "Add the tag from inside any note, or start a new one here." },
  }[view];
  return (
    <EmptyState
      {...map}
      action={
        view === "archived" ? (
          <Button asChild variant="outline">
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
