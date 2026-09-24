"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Archive,
  Globe2,
  Hash,
  MoreHorizontal,
  NotebookText,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/providers/workspace-provider";
import { useShell } from "./shell-context";
import { CreditsCard } from "./credits-card";
import { UserMenu } from "./user-menu";
import { LogoMark } from "@/components/ui/logo";
import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { createTag, deleteTag, renameTag } from "@/lib/notes-db";
import { cn, isMac } from "@/lib/utils";
import type { Tag } from "@/lib/types";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { notes, tags, tagCounts, user } = useWorkspace();
  const { openCommand, newNote } = useShell();
  const [tagDialog, setTagDialog] = useState<{ mode: "create" | "rename"; tag?: Tag } | null>(null);
  const [deleting, setDeleting] = useState<Tag | null>(null);

  const active = notes.filter((n) => !n.isArchived);
  const counts = {
    all: active.length,
    favorites: active.filter((n) => n.isFavorite).length,
    published: active.filter((n) => n.isPublic).length,
    archived: notes.length - active.length,
  };

  const nav = [
    { href: "/dashboard", label: "All notes", icon: NotebookText, count: counts.all },
    { href: "/dashboard/favorites", label: "Favorites", icon: Star, count: counts.favorites },
    { href: "/dashboard/published", label: "Published", icon: Globe2, count: counts.published },
    { href: "/dashboard/archived", label: "Archive", icon: Archive, count: counts.archived },
  ];

  return (
    <div className="flex h-full flex-col bg-chamber text-chamber-ink">
      <div className="flex items-center justify-between px-5 pb-4 pt-5">
        <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-2 text-[18px] font-semibold">
          <LogoMark className="size-5" />
          Notes<span className="-ml-1 font-serif text-[21px] font-normal italic"> ai</span>
        </Link>
      </div>

      <div className="space-y-2 px-3">
        <Button
          variant="primary"
          className="w-full justify-start"
          onClick={() => {
            newNote();
            onNavigate?.();
          }}
        >
          <Plus /> New note
          <Kbd className="ml-auto border-vast/30">{isMac() ? "⌥N" : "Alt N"}</Kbd>
        </Button>
        <button
          onClick={() => {
            openCommand();
            onNavigate?.();
          }}
          className="flex h-11 w-full items-center gap-2 rounded-btn border border-chamber-ink/20 px-4 text-[15px] text-chamber-ink/60 transition-colors hover:border-chamber-ink/50 hover:text-chamber-ink"
        >
          <Search className="size-[18px]" /> Search
          <Kbd className="ml-auto">{isMac() ? "⌘K" : "Ctrl K"}</Kbd>
        </button>
      </div>

      <nav className="thin-scrollbar mt-5 flex-1 overflow-y-auto px-3 pb-4" aria-label="Notes">
        <ul className="space-y-0.5">
          {nav.map(({ href, label, icon: Icon, count }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-full px-4 text-[15px] font-medium transition-colors",
                    isActive
                      ? "bg-lavender text-vast"
                      : "text-chamber-ink/70 hover:bg-chamber-ink/10 hover:text-chamber-ink"
                  )}
                >
                  <Icon className="size-[18px]" />
                  {label}
                  {count > 0 && (
                    <span className={cn("ml-auto text-[13px] tabular-nums", isActive ? "text-vast/60" : "opacity-50")}>
                      {count}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-7 flex items-center justify-between px-4">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-chamber-ink/40">Tags</p>
          <button
            onClick={() => setTagDialog({ mode: "create" })}
            className="grid size-7 place-items-center rounded-full text-chamber-ink/50 hover:bg-chamber-ink/10 hover:text-chamber-ink"
            aria-label="New tag"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <ul className="mt-1 space-y-0.5">
          {tags.length === 0 && (
            <li className="px-4 py-2 text-[14px] leading-snug text-chamber-ink/40">
              Tags you create show up here.
            </li>
          )}
          {tags.map((tag) => {
            const href = `/dashboard/tags/${tag.id}`;
            const isActive = pathname === href;
            return (
              <li key={tag.id} className="group relative">
                <Link
                  href={href}
                  onClick={onNavigate}
                  className={cn(
                    "flex h-10 items-center gap-3 rounded-full pl-4 pr-10 text-[15px] transition-colors",
                    isActive
                      ? "bg-chamber-ink text-chamber"
                      : "text-chamber-ink/70 hover:bg-chamber-ink/10 hover:text-chamber-ink"
                  )}
                >
                  <Hash className="size-4 opacity-60" />
                  <span className="truncate">{tag.name}</span>
                  <span className="ml-auto text-[13px] tabular-nums opacity-50 group-hover:opacity-0">
                    {tagCounts[tag.id] ?? 0}
                  </span>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={cn(
                      "absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100",
                      isActive ? "text-chamber hover:bg-chamber/10" : "hover:bg-chamber-ink/15"
                    )}
                    aria-label={`Options for ${tag.name}`}
                  >
                    <MoreHorizontal className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" side="right">
                    <DropdownMenuItem
                      onSelect={() => {
                        newNote({ tagIds: [tag.id] });
                        onNavigate?.();
                      }}
                    >
                      <Plus /> New note in #{tag.name}
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setTagDialog({ mode: "rename", tag })}>
                      <Pencil /> Rename
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive onSelect={() => setDeleting(tag)}>
                      <Trash2 /> Delete tag
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-2 p-3">
        <CreditsCard onNavigate={onNavigate} />
        <UserMenu onNavigate={onNavigate} />
      </div>

      <TagNameDialog
        state={tagDialog}
        onClose={() => setTagDialog(null)}
        existing={tags}
        uid={user.uid}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete this tag?"
        description={
          deleting
            ? `“${deleting.name}” will be removed from ${tagCounts[deleting.id] ?? 0} note(s). The notes themselves stay.`
            : undefined
        }
        confirmLabel="Delete tag"
        destructive
        onConfirm={async () => {
          if (!deleting) return;
          await deleteTag(user.uid, deleting.id, notes);
          toast.success("Tag deleted");
        }}
      />
    </div>
  );
}

export function TagNameDialog({
  state,
  onClose,
  existing,
  uid,
  onCreated,
}: {
  state: { mode: "create" | "rename"; tag?: Tag } | null;
  onClose: () => void;
  existing: Tag[];
  uid: string;
  onCreated?: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [lastKey, setLastKey] = useState<string | null>(null);
  const key = state ? `${state.mode}-${state.tag?.id ?? ""}` : null;
  if (key !== lastKey) {
    setLastKey(key);
    setName(state?.tag?.name ?? "");
  }

  const trimmed = name.trim();
  const duplicate = existing.some(
    (t) => t.name.toLowerCase() === trimmed.toLowerCase() && t.id !== state?.tag?.id
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!trimmed || duplicate || !state) return;
    if (state.mode === "create") {
      const id = createTag(uid, trimmed);
      onCreated?.(id);
      toast.success(`Tag “${trimmed}” created`);
    } else if (state.tag) {
      void renameTag(uid, state.tag.id, trimmed);
      toast.success("Tag renamed");
    }
    onClose();
  }

  return (
    <Dialog open={!!state} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{state?.mode === "rename" ? "Rename tag" : "New tag"}</DialogTitle>
          <DialogDescription>Short and lowercase works best — like “research” or “ideas”.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Input
            autoFocus
            maxLength={40}
            placeholder="Tag name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={duplicate}
          />
          {duplicate && <p className="text-sm text-danger">A tag with that name already exists.</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!trimmed || duplicate}>
              {state?.mode === "rename" ? "Save" : "Create tag"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
