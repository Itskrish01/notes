"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Command } from "cmdk";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Archive,
  CreditCard,
  FileText,
  Globe2,
  Hash,
  Moon,
  NotebookText,
  Plus,
  Search,
  Settings,
  Star,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useWorkspace } from "@/providers/workspace-provider";
import { relativeTime } from "@/lib/utils";

export function CommandMenu({
  open,
  onOpenChange,
  onNewNote,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewNote: (title?: string) => void;
}) {
  const router = useRouter();
  const { notes, tags } = useWorkspace();
  const { resolvedTheme, setTheme } = useTheme();
  const [search, setSearch] = useState("");

  const sorted = useMemo(
    () => [...notes].sort((a, b) => b.updatedAt - a.updatedAt),
    [notes]
  );
  const visibleNotes = search ? sorted : sorted.filter((n) => !n.isArchived).slice(0, 6);

  function run(fn: () => void) {
    onOpenChange(false);
    setSearch("");
    fn();
  }

  const item =
    "flex h-10 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-sm text-text outline-none data-[selected=true]:bg-primary-tint data-[selected=true]:text-primary data-[selected=true]:[&_svg]:text-primary [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted";
  const group =
    "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-midnight/30 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-24px)] max-w-[620px] -translate-x-1/2 overflow-hidden rounded-xl bg-surface text-ink shadow-float data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]"
          aria-describedby={undefined}
        >
          <DialogPrimitive.Title className="sr-only">Search notes and commands</DialogPrimitive.Title>
          <Command
            loop
            filter={(value, query, keywords) => {
              const hay = `${value} ${keywords?.join(" ") ?? ""}`.toLowerCase();
              return query
                .toLowerCase()
                .split(/\s+/)
                .every((w) => hay.includes(w))
                ? 1
                : 0;
            }}
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4">
              <Search className="size-[18px] text-muted" />
              <Command.Input
                autoFocus
                value={search}
                onValueChange={setSearch}
                placeholder="Search notes, tags and actions…"
                className="h-12 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted"
              />
              <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">Esc</kbd>
            </div>
            <Command.List className="thin-scrollbar max-h-[min(60vh,440px)] overflow-y-auto p-1.5">
              <Command.Empty className="px-4 py-10 text-center text-sm text-muted">
                Nothing matches “{search}”.
              </Command.Empty>

              <Command.Group heading="Actions" className={group}>
                <Command.Item value="new note create" className={item} onSelect={() => run(() => onNewNote())}>
                  <Plus /> New note
                </Command.Item>
                {search.trim().length > 1 && (
                  <Command.Item
                    value={`new note titled ${search}`}
                    keywords={[search]}
                    className={item}
                    onSelect={() => {
                      const title = search.trim();
                      run(() => onNewNote(title));
                    }}
                  >
                    <Plus /> New note titled “{search.trim()}”
                  </Command.Item>
                )}
                <Command.Item
                  value="toggle theme dark light mode"
                  className={item}
                  onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}
                >
                  {resolvedTheme === "dark" ? <Sun /> : <Moon />} Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
                </Command.Item>
              </Command.Group>

              {visibleNotes.length > 0 && (
                <Command.Group heading={search ? "Notes" : "Recent notes"} className={group}>
                  {visibleNotes.map((note) => (
                    <Command.Item
                      key={note.id}
                      value={`${note.title || "Untitled"} ${note.id}`}
                      keywords={[note.excerpt]}
                      className={item}
                      onSelect={() => run(() => router.push(`/dashboard/notes/${note.id}`))}
                    >
                      {note.isArchived ? <Archive /> : note.isFavorite ? <Star /> : <FileText />}
                      <span className="min-w-0 flex-1 truncate">{note.title || "Untitled"}</span>
                      <span className="shrink-0 text-caption text-muted">{relativeTime(note.updatedAt)}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              {tags.length > 0 && (
                <Command.Group heading="Tags" className={group}>
                  {tags.map((tag) => (
                    <Command.Item
                      key={tag.id}
                      value={`tag ${tag.name}`}
                      className={item}
                      onSelect={() => run(() => router.push(`/dashboard/tags/${tag.id}`))}
                    >
                      <Hash /> {tag.name}
                    </Command.Item>
                  ))}
                </Command.Group>
              )}

              <Command.Group heading="Go to" className={group}>
                {[
                  { href: "/dashboard", label: "All notes", icon: NotebookText },
                  { href: "/dashboard/favorites", label: "Favorites", icon: Star },
                  { href: "/dashboard/published", label: "Published", icon: Globe2 },
                  { href: "/dashboard/archived", label: "Archive", icon: Archive },
                  { href: "/dashboard/billing", label: "Credits & billing", icon: CreditCard },
                  { href: "/dashboard/settings", label: "Settings", icon: Settings },
                ].map(({ href, label, icon: Icon }) => (
                  <Command.Item
                    key={href}
                    value={`go ${label}`}
                    className={item}
                    onSelect={() => run(() => router.push(href))}
                  >
                    <Icon /> {label}
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
