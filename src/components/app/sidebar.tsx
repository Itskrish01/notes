"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Archive,
  ChevronsLeft,
  Globe2,
  Home,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/providers/workspace-provider";
import { useShell } from "./shell-context";
import { CreditsCard } from "./credits-card";
import { UserMenu } from "./user-menu";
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
import { tagColor } from "@/lib/tag-colors";
import { cn, isMac } from "@/lib/utils";
import type { Tag } from "@/lib/types";

const row =
  "group flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm transition-colors duration-150";

export function Sidebar({ onNavigate, onCollapse }: { onNavigate?: () => void; onCollapse?: () => void }) {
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
  const favorites = active
    .filter((n) => n.isFavorite)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 6);

  const nav = [
    { href: "/dashboard", label: "All notes", icon: Home, count: counts.all },
    { href: "/dashboard/favorites", label: "Favorites", icon: Star, count: counts.favorites },
    { href: "/dashboard/published", label: "Published", icon: Globe2, count: counts.published },
    { href: "/dashboard/archived", label: "Archive", icon: Archive, count: counts.archived },
  ];

  return (
    <div className="flex h-full flex-col bg-canvas text-ink">
      <div className="flex items-center gap-1 p-2">
        <div className="min-w-0 flex-1">
          <UserMenu onNavigate={onNavigate} />
        </div>
        {onCollapse && (
          <button
            onClick={onCollapse}
            aria-label="Hide sidebar"
            className="grid size-7 place-items-center rounded-md text-ink/45 hover:bg-hover hover:text-ink"
          >
            <ChevronsLeft className="size-4" />
          </button>
        )}
      </div>

      <div className="space-y-px px-2">
        <button
          onClick={() => {
            openCommand();
            onNavigate?.();
          }}
          className={cn(row, "text-ink/60 hover:bg-hover")}
        >
          <Search className="size-4" /> Search
          <Kbd className="ml-auto">{isMac() ? "⌘K" : "Ctrl K"}</Kbd>
        </button>
        <Link href="/dashboard/settings" onClick={onNavigate} className={cn(row, "text-ink/60 hover:bg-hover", pathname === "/dashboard/settings" && "bg-active font-medium text-ink")}>
          <Settings className="size-4" /> Settings
        </Link>
        <button
          onClick={() => {
            newNote();
            onNavigate?.();
          }}
          className={cn(row, "text-ink/60 hover:bg-hover")}
        >
          <Plus className="size-4" /> New note
          <Kbd className="ml-auto">{isMac() ? "⌥N" : "Alt N"}</Kbd>
        </button>
      </div>

      <nav className="thin-scrollbar mt-4 flex-1 overflow-y-auto px-2 pb-4" aria-label="Notes">
        <ul className="space-y-px">
          {nav.map(({ href, label, icon: Icon, count }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(row, isActive ? "bg-active font-medium text-ink" : "text-ink/70 hover:bg-hover")}
                >
                  <Icon className={cn("size-4", isActive ? "text-ink/80" : "text-ink/45")} />
                  {label}
                  {count > 0 && <span className="ml-auto text-caption tabular-nums text-ink/40">{count}</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        {favorites.length > 0 && (
          <>
            <p className="mb-1 mt-5 px-2 text-caption font-medium text-ink/45">Favorites</p>
            <ul className="space-y-px">
              {favorites.map((n) => {
                const href = `/dashboard/notes/${n.id}`;
                return (
                  <li key={n.id}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      className={cn(row, pathname === href ? "bg-active font-medium text-ink" : "text-ink/70 hover:bg-hover")}
                    >
                      <span className="text-[13px] text-ink/45">📄</span>
                      <span className="truncate">{n.title || "Untitled"}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <div className="mb-1 mt-5 flex items-center justify-between px-2">
          <p className="text-caption font-medium text-ink/45">Tags</p>
          <button
            onClick={() => setTagDialog({ mode: "create" })}
            className="grid size-5 place-items-center rounded text-ink/45 hover:bg-hover hover:text-ink"
            aria-label="New tag"
          >
            <Plus className="size-3.5" />
          </button>
        </div>
        <ul className="space-y-px">
          {tags.length === 0 && (
            <li className="px-2 py-1 text-[13px] leading-snug text-ink/40">Tags you create show up here.</li>
          )}
          {tags.map((tag) => {
            const href = `/dashboard/tags/${tag.id}`;
            const isActive = pathname === href;
            return (
              <li key={tag.id} className="group/tag relative">
                <Link
                  href={href}
                  onClick={onNavigate}
                  className={cn(row, "pr-8", isActive ? "bg-active" : "hover:bg-hover")}
                >
                  <span className={cn("max-w-[160px] truncate rounded px-1.5 text-[13px] leading-5", tagColor(tag.id))}>
                    {tag.name}
                  </span>
                  <span className="ml-auto text-caption tabular-nums text-ink/40 group-hover/tag:opacity-0">
                    {tagCounts[tag.id] ?? 0}
                  </span>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="absolute right-1 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-ink/50 opacity-0 transition-opacity hover:bg-active focus-visible:opacity-100 group-hover/tag:opacity-100 data-[state=open]:opacity-100"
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
                      <Plus /> New note with this tag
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

      <div className="p-2">
        <CreditsCard onNavigate={onNavigate} />
      </div>

      <TagNameDialog state={tagDialog} onClose={() => setTagDialog(null)} existing={tags} uid={user.uid} />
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
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{state?.mode === "rename" ? "Rename tag" : "New tag"}</DialogTitle>
          <DialogDescription>Short works best — like “research” or “ideas”.</DialogDescription>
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
            <Button variant="ghost" onClick={onClose}>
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
