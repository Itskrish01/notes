"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { useWorkspace } from "@/providers/workspace-provider";
import { useShell } from "./shell-context";
import { NoteRow } from "./note-card";
import { groupNotesByDate } from "@/lib/note-groups";
import { htmlToText } from "@/lib/text";

/** The middle column beside the editor: every note, newest first, grouped by date. */
export function NoteListPane({ activeId }: { activeId: string }) {
  const { notes, tags } = useWorkspace();
  const { newNote } = useShell();
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search.trim().toLowerCase());

  const groups = useMemo(() => {
    let list = notes.filter((n) => !n.isArchived || n.id === activeId);
    if (query) list = list.filter((n) => `${n.title}\n${htmlToText(n.content)}`.toLowerCase().includes(query));
    list = [...list].sort((a, b) => b.updatedAt - a.updatedAt);
    return groupNotesByDate(list, { pinFavorites: true });
  }, [notes, query, activeId]);

  return (
    <aside className="sticky top-0 hidden h-dvh w-[300px] shrink-0 flex-col border-r border-line bg-surface xl:flex">
      <div className="flex h-14 items-center justify-between px-4 group-data-[collapsed=true]/shell:pl-14">
        <p className="text-[15px] font-semibold text-ink">
          Notes <span className="ml-1 font-normal text-muted tabular-nums">{notes.filter((n) => !n.isArchived).length}</span>
        </p>
        <button
          onClick={() => newNote()}
          className="grid size-8 place-items-center rounded-full border border-line text-ink transition-colors hover:bg-hover"
          aria-label="New note"
        >
          <Plus className="size-4" />
        </button>
      </div>
      <div className="relative px-3 pb-2">
        <Search className="pointer-events-none absolute left-6 top-1/2 size-3.5 -translate-y-[calc(50%+4px)] text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search"
          aria-label="Search notes"
          className="h-8 w-full rounded-full border border-line bg-canvas pl-8 pr-7 text-[13px] placeholder:text-muted focus:border-ink focus:outline-none"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-5 top-1/2 grid size-5 -translate-y-[calc(50%+4px)] place-items-center rounded-full text-muted hover:text-ink"
            aria-label="Clear search"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
      <div className="thin-scrollbar flex-1 overflow-y-auto pb-6">
        {groups.length === 0 && <p className="px-4 py-6 text-center text-[13px] text-muted">No notes match.</p>}
        {groups.map((g) => (
          <section key={g.key}>
            <h2 className="sticky top-0 z-10 bg-surface/95 px-4 pb-1 pt-4 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted backdrop-blur">
              {g.label}
            </h2>
            <div className="divide-y divide-line">
              {g.notes.map((n) => (
                <NoteRow key={n.id} note={n} tags={tags} active={n.id === activeId} compact />
              ))}
            </div>
          </section>
        ))}
      </div>
    </aside>
  );
}
