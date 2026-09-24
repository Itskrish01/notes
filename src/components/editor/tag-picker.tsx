"use client";

import { useState } from "react";
import { Check, Hash, Plus, X } from "lucide-react";
import { useWorkspace } from "@/providers/workspace-provider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { addTagToNote, createTag, removeTagFromNote } from "@/lib/notes-db";
import { cn } from "@/lib/utils";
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
    <div className="flex flex-wrap items-center gap-1.5">
      {selected.map((t) => (
        <span
          key={t.id}
          className="group inline-flex items-center gap-1 rounded-[8px] bg-ink py-1 pl-2.5 pr-1 text-[13px] font-medium text-canvas"
        >
          {t.name}
          <button
            onClick={() => toggle(t.id)}
            className="grid size-5 place-items-center rounded-[5px] opacity-60 hover:bg-canvas/20 hover:opacity-100"
            aria-label={`Remove tag ${t.name}`}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQuery(""); }}>
        <PopoverTrigger className="inline-flex h-7 items-center gap-1 rounded-[8px] border-2 border-dashed border-stone px-2.5 text-[13px] font-medium text-muted transition-colors hover:border-line hover:text-ink data-[state=open]:border-line data-[state=open]:text-ink">
          <Plus className="size-3.5" /> {selected.length ? "Tag" : "Add tag"}
        </PopoverTrigger>
        <PopoverContent className="w-64 p-2">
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
            className="h-10 w-full rounded-[12px] border-2 border-line bg-canvas px-3 text-[15px] focus:outline-none"
          />
          <div className="thin-scrollbar mt-1.5 max-h-60 overflow-y-auto">
            {filtered.map((t) => {
              const on = note.tagIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => toggle(t.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-[12px] px-3 py-2 text-left text-[15px] hover:bg-lavender hover:text-vast"
                  )}
                >
                  <Hash className="size-4 opacity-50" />
                  <span className="flex-1 truncate">{t.name}</span>
                  {on && <Check className="size-4" />}
                </button>
              );
            })}
            {q && !exact && (
              <button
                onClick={create}
                className="flex w-full items-center gap-2 rounded-[12px] px-3 py-2 text-left text-[15px] hover:bg-lavender hover:text-vast"
              >
                <Plus className="size-4" /> Create “{query.trim()}”
              </button>
            )}
            {!q && tags.length === 0 && (
              <p className="px-3 py-3 text-sm text-muted">Type to create your first tag.</p>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
