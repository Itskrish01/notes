"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Archive,
  ArchiveRestore,
  Copy,
  Download,
  Globe2,
  MoreHorizontal,
  Share2,
  Star,
  StarOff,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/providers/workspace-provider";
import { useShell } from "./shell-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteNote, duplicateNote, patchNote } from "@/lib/notes-db";
import { downloadFile, htmlToMarkdown, htmlToText, slugify } from "@/lib/text";
import { cn } from "@/lib/utils";
import type { Note } from "@/lib/types";

export function exportNote(note: Note, format: "md" | "txt" | "html") {
  const name = slugify(note.title || "untitled");
  const title = note.title || "Untitled";
  if (format === "md") {
    downloadFile(`${name}.md`, `# ${title}\n\n${htmlToMarkdown(note.content)}`, "text/markdown");
  } else if (format === "txt") {
    downloadFile(`${name}.txt`, `${title}\n\n${htmlToText(note.content)}\n`, "text/plain");
  } else {
    downloadFile(
      `${name}.html`,
      `<!doctype html><meta charset="utf-8"><title>${title.replace(/</g, "&lt;")}</title><h1>${title.replace(/</g, "&lt;")}</h1>\n${note.content}`,
      "text/html"
    );
  }
}

export function useNoteCommands() {
  const router = useRouter();
  const { user } = useWorkspace();
  const { openShare } = useShell();

  return {
    toggleFavorite: (note: Note) => {
      void patchNote(note.id, { isFavorite: !note.isFavorite });
      toast.success(note.isFavorite ? "Removed from favorites" : "Added to favorites");
    },
    toggleArchive: (note: Note) => {
      void patchNote(note.id, { isArchived: !note.isArchived, ...(note.isArchived ? {} : { isFavorite: false }) });
      toast.success(note.isArchived ? "Note restored" : "Note archived", {
        action: {
          label: "Undo",
          onClick: () => void patchNote(note.id, { isArchived: note.isArchived, isFavorite: note.isFavorite }),
        },
      });
    },
    duplicate: (note: Note) => {
      const id = duplicateNote(user.uid, note);
      toast.success("Note duplicated");
      router.push(`/dashboard/notes/${id}`);
    },
    share: (note: Note) => openShare(note.id),
    remove: async (note: Note) => {
      await deleteNote(note.id);
      toast.success("Note deleted");
    },
  };
}

export function NoteActionsMenu({
  note,
  className,
  onDeleted,
  align = "end",
}: {
  note: Note;
  className?: string;
  onDeleted?: () => void;
  align?: "start" | "end";
}) {
  const cmd = useNoteCommands();
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "grid size-9 place-items-center rounded-full transition-colors hover:bg-ink/10 data-[state=open]:bg-lavender data-[state=open]:text-vast",
            className
          )}
          aria-label="Note options"
        >
          <MoreHorizontal className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} onClick={(e) => e.stopPropagation()}>
          {!note.isArchived && (
            <DropdownMenuItem onSelect={() => cmd.toggleFavorite(note)}>
              {note.isFavorite ? <StarOff /> : <Star />}
              {note.isFavorite ? "Remove favorite" : "Add to favorites"}
            </DropdownMenuItem>
          )}
          {!note.isArchived && (
            <DropdownMenuItem onSelect={() => cmd.share(note)}>
              {note.isPublic ? <Globe2 /> : <Share2 />} {note.isPublic ? "Sharing settings" : "Share publicly"}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => cmd.duplicate(note)}>
            <Copy /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Download /> Export
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem onSelect={() => exportNote(note, "md")}>Markdown (.md)</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => exportNote(note, "txt")}>Plain text (.txt)</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => exportNote(note, "html")}>HTML (.html)</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => cmd.toggleArchive(note)}>
            {note.isArchived ? <ArchiveRestore /> : <Archive />}
            {note.isArchived ? "Restore" : "Archive"}
          </DropdownMenuItem>
          <DropdownMenuItem destructive onSelect={() => setConfirm(true)}>
            <Trash2 /> Delete forever
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this note?"
        description={`“${note.title || "Untitled"}” will be permanently deleted${note.isPublic ? " and its public link will stop working" : ""}. This can't be undone.`}
        confirmLabel="Delete forever"
        destructive
        onConfirm={async () => {
          await cmd.remove(note);
          onDeleted?.();
        }}
      />
    </>
  );
}
