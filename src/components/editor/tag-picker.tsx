"use client";

import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { useWorkspace } from "@/providers/workspace-provider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { addTagToNote, createTag, removeTagFromNote } from "@/lib/notes-db";
import { cn } from "@/lib/utils";
import { tagColor } from "@/lib/tag-colors";
import type { Note } from "@/lib/types";

export function TagPicker({ note }: { note: Note }) {
  const { tags, user } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = tags.filter((t) => t.name.toLowerCase().includes(q));
  const exact = tags.some((t) => t.name.toLowerCase() === q);
  const selected = note.tagIds.map((id) => tags.find((t) => t.id === id)).filter(Boolean) as typeof tags;

  function toggle(id: string) {
    if (note.tagIds.includes(id)) void removeTagFromNote(note.id, id);
    else void addTagToNote(note.id, id);
  }

  function create() {
    if (!q || exact) return;
    const id = createTag(user.uid, query.trim());
    void addTagToNote(note.id, id);
    setQuery("");
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      {selected.map((t) => (
        <span
          key={t.id}
          className={cn("group inline-flex items-center gap-0.5 rounded-full py-px pl-2 pr-0.5 text-[12.5px] leading-5", tagColor(t.id))}
        >
          {t.name}
          <button
            onClick={() => toggle(t.id)}
            className="grid size-4 place-items-center rounded-full opacity-50 hover:bg-ink/10 hover:opacity-100"
            aria-label={`Remove tag ${t.name}`}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQuery(""); }}>
        <PopoverTrigger className="inline-flex h-7 items-center gap-1 rounded-full border border-dashed border-line-strong px-2.5 text-[13px] text-muted transition-colors hover:border-primary hover:text-primary data-[state=open]:border-primary data-[state=open]:text-primary">
          {selected.length ? <Plus className="size-3.5" /> : "Empty"}
        </PopoverTrigger>
        <PopoverContent className="w-64 p-1.5">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const match = tags.find((x) => x.name.toLowerCase() === q);
                if (match) {
                  toggle(match.id);
                  setQuery("");
                } else if (q) {
                  create();
                }
              }
            }}
            maxLength={40}
            placeholder="Find or create a tag…"
            className="h-9 w-full rounded-full border border-line bg-canvas px-3 text-sm placeholder:text-muted focus:border-azure focus:outline-none"
          />
          <div className="thin-scrollbar mt-1 max-h-60 overflow-y-auto">
            {filtered.map((t) => {
              const on = note.tagIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => toggle(t.id)}
                  className="flex h-8 w-full items-center gap-2 rounded-xl px-2 text-left text-sm hover:bg-hover"
                >
                  <span className="flex-1 truncate">
                    <span className={cn("rounded-full px-2 py-px text-[12.5px]", tagColor(t.id))}>{t.name}</span>
                  </span>
                  {on && <Check className="size-4 text-primary" />}
                </button>
              );
            })}
            {q && !exact && (
              <button
                onClick={create}
                className="flex h-8 w-full items-center gap-2 rounded-xl px-2 text-left text-sm hover:bg-hover"
              >
                <Plus className="size-4 text-muted" /> Create <span className="rounded-full bg-primary-tint px-2 py-px text-[12.5px] text-primary">{query.trim()}</span>
              </button>
            )}
            {!q && tags.length === 0 && (
              <p className="px-2 py-2 text-sm text-muted">Type to create your first tag.</p>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
