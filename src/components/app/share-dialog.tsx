"use client";

import { useEffect, useState } from "react";
import { collection, getCountFromServer, query, where } from "firebase/firestore";
import { Check, Copy, ExternalLink, Globe2, Lock, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/providers/workspace-provider";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { getDb } from "@/lib/firebase/db";
import { patchNote } from "@/lib/notes-db";
import { track } from "@/lib/firebase/analytics";

export function publicUrl(id: string) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/n/${id}`;
}

export function ShareDialog({ noteId, onClose }: { noteId: string | null; onClose: () => void }) {
  const { getNote, user } = useWorkspace();
  const note = noteId ? getNote(noteId) : undefined;
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState<{ likes: number; dislikes: number } | null>(null);

  useEffect(() => {
    setStats(null);
    if (!note?.isPublic) return;
    let cancelled = false;
    const col = collection(getDb(), "notes", note.id, "reactions");
    Promise.all([
      getCountFromServer(query(col, where("type", "==", "like"))),
      getCountFromServer(query(col, where("type", "==", "dislike"))),
    ])
      .then(([l, d]) => !cancelled && setStats({ likes: l.data().count, dislikes: d.data().count }))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [note?.id, note?.isPublic]);

  async function toggle(value: boolean) {
    if (!note) return;
    try {
      await patchNote(note.id, {
        isPublic: value,
        authorName: user.displayName || user.email?.split("@")[0] || "Anonymous",
      });
      track(value ? "note_publish" : "note_unpublish");
      toast.success(value ? "Anyone with the link can read this note" : "Note is private again");
    } catch {
      toast.error("Couldn't update sharing");
    }
  }

  async function copy() {
    if (!note) return;
    await navigator.clipboard.writeText(publicUrl(note.id));
    setCopied(true);
    toast.success("Link copied");
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <Dialog open={!!noteId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share note</DialogTitle>
          <DialogDescription>
            Publish a read-only page for “{note?.title || "Untitled"}”. Readers can react, but never edit.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-4 rounded-[24px] border-2 border-line p-4">
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-full ${note?.isPublic ? "bg-forest text-cream" : "bg-sunken text-ink"}`}
          >
            {note?.isPublic ? <Globe2 className="size-5" /> : <Lock className="size-5" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{note?.isPublic ? "Public on the web" : "Private"}</p>
            <p className="text-sm text-muted">
              {note?.isPublic ? "Anyone with the link can view" : "Only you can see this note"}
            </p>
          </div>
          <Switch checked={!!note?.isPublic} onCheckedChange={toggle} label="Make public" />
        </div>

        {note?.isPublic && (
          <div className="mt-4 animate-rise space-y-4">
            <div className="flex gap-2">
              <div className="flex h-12 min-w-0 flex-1 items-center rounded-input border-2 border-stone bg-sunken px-4 text-[15px]">
                <span className="truncate">{publicUrl(note.id)}</span>
              </div>
              <Button variant="primary" onClick={copy} className="h-12">
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-line px-3 py-1.5">
                  <ThumbsUp className="size-4" /> {stats?.likes ?? "–"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-line px-3 py-1.5">
                  <ThumbsDown className="size-4" /> {stats?.dislikes ?? "–"}
                </span>
              </div>
              <Button asChild variant="link" size="sm">
                <a href={`/n/${note.id}`} target="_blank" rel="noreferrer">
                  Open page <ExternalLink />
                </a>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
