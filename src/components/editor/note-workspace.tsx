"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getDoc } from "firebase/firestore";
import { useEditorState } from "@tiptap/react";
import {
  AlertTriangle,
  ArchiveRestore,
  ArrowLeft,
  Check,
  CloudOff,
  Globe2,
  Share2,
  Sparkles,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/providers/workspace-provider";
import { useShell } from "@/components/app/shell-context";
import { NoteActionsMenu } from "@/components/app/note-actions";
import { RouteLoading } from "@/components/app/route-loading";
import {
  EditorContent,
  EditorToolbar,
  LinkDialog,
  MathDialog,
  SelectionBubble,
  useRichEditor,
} from "./rich-editor";
import { AIPanel } from "./ai-panel";
import { TagPicker } from "./tag-picker";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { Waveform } from "@/components/ui/waveform";
import { EmptyState } from "@/components/ui/empty-state";
import { deleteNote, noteRef, patchNote, saveNote } from "@/lib/notes-db";
import { readingTime } from "@/lib/text";
import { cn, formatDate, isMac, relativeTime } from "@/lib/utils";
import type { Note } from "@/lib/types";

export function NoteWorkspace({ id }: { id: string }) {
  const { getNote, ready } = useWorkspace();
  const note = getNote(id);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!ready || note) {
      setMissing(false);
      return;
    }
    // The list may not include a note created a moment ago — check directly.
    let cancelled = false;
    const t = setTimeout(() => {
      getDoc(noteRef(id))
        .then((snap) => !cancelled && setMissing(!snap.exists()))
        .catch(() => !cancelled && setMissing(true));
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [ready, note, id]);

  if (!note) {
    if (!missing) return <RouteLoading variant="editor" />;
    return (
      <div className="mx-auto max-w-[820px] px-5 pt-16">
        <EmptyState
          icon={<AlertTriangle />}
          title="Note not found."
          description="It may have been deleted, or it belongs to another account."
          action={
            <Button asChild variant="primary">
              <Link href="/dashboard">Back to notes</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return <NoteEditorView key={id} note={note} />;
}

type SaveState = "saved" | "pending" | "saving" | "offline" | "error";

function NoteEditorView({ note }: { note: Note }) {
  const router = useRouter();
  const { openShare } = useShell();
  const [title, setTitle] = useState(note.title);
  const [status, setStatus] = useState<SaveState>("saved");
  const [aiOpen, setAiOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);

  const titleRef = useRef(note.title);
  const contentRef = useRef(note.content);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedBlank = useRef(!note.title.trim() && !note.content.replace(/<[^>]+>/g, "").trim());
  const titleEl = useRef<HTMLTextAreaElement>(null);

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!dirty.current) return;
    dirty.current = false;
    const offline = typeof navigator !== "undefined" && !navigator.onLine;
    setStatus(offline ? "offline" : "saving");
    saveNote(note.id, { title: titleRef.current, content: contentRef.current })
      .then(() => {
        if (!dirty.current) setStatus("saved");
      })
      .catch((err) => {
        console.error("[save]", err);
        dirty.current = true;
        setStatus("error");
      });
  }, [note.id]);

  const schedule = useCallback(() => {
    dirty.current = true;
    setStatus("pending");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 700);
  }, [flush]);

  const scheduleRef = useRef(schedule);
  scheduleRef.current = schedule;

  const { editor, mathEdit, setMathEdit } = useRichEditor({
    initialContent: note.content,
    autofocus: !!note.title && !note.content,
    onChange: (ed) => {
      contentRef.current = ed.getHTML();
      scheduleRef.current();
    },
  });

  // Focus the title for brand-new notes.
  useEffect(() => {
    if (!note.title && startedBlank.current) titleEl.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply edits made on another device while this note is open and idle.
  useEffect(() => {
    if (!editor || dirty.current) return;
    if (note.content !== contentRef.current && !editor.isFocused) {
      contentRef.current = note.content;
      editor.commands.setContent(note.content, { emitUpdate: false });
    }
    if (note.title !== titleRef.current && document.activeElement !== titleEl.current) {
      titleRef.current = note.title;
      setTitle(note.title);
    }
  }, [note.content, note.title, editor]);

  // Flush on tab hide / unload / unmount; drop notes that were never written in.
  useEffect(() => {
    const wasBlank = startedBlank.current;
    const onHide = () => document.visibilityState === "hidden" && flush();
    const onUnload = () => flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onUnload);
      const blank = !titleRef.current.trim() && !contentRef.current.replace(/<[^>]+>/g, "").trim();
      if (wasBlank && blank) {
        if (timer.current) clearTimeout(timer.current);
        void deleteNote(note.id).catch(() => {});
      } else {
        flush();
      }
    };
  }, [flush, note.id]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        dirty.current = true;
        flush();
        toast.success("Saved");
      } else if (mod && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setAiOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flush]);

  // Auto-size the title
  useEffect(() => {
    const el = titleEl.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
  }, [title]);

  const updateTitle = (value: string) => {
    const clean = value.replace(/\n/g, " ").slice(0, 300);
    setTitle(clean);
    titleRef.current = clean;
    schedule();
  };

  const words = useEditorState({
    editor,
    selector: ({ editor: e }) => (e ? e.storage.characterCount.words() : note.wordCount),
  }) ?? note.wordCount;

  const mod = isMac() ? "⌘" : "Ctrl ";

  return (
    <div className="relative min-h-dvh">
      {/* Top bar */}
      <div className="sticky top-[68px] z-30 bg-canvas/90 backdrop-blur lg:top-0">
        <div className="mx-auto flex max-w-[1100px] items-center gap-2 px-4 py-3 sm:px-6 lg:py-4">
          <Button
            variant="ghost"
            size="sm"
            className="rounded-full"
            onClick={() => (window.history.length > 1 ? router.back() : router.push("/dashboard"))}
          >
            <ArrowLeft /> <span className="hidden sm:inline">Notes</span>
          </Button>

          <SaveStatus status={status} updatedAt={note.updatedAt} />

          <div className="ml-auto flex items-center gap-1.5">
            <Tooltip content={note.isFavorite ? "Remove from favorites" : "Add to favorites"}>
              <button
                onClick={() => void patchNote(note.id, { isFavorite: !note.isFavorite })}
                className="grid size-10 place-items-center rounded-full hover:bg-sunken"
                aria-pressed={note.isFavorite}
                aria-label="Favorite"
              >
                <Star className={cn("size-5", note.isFavorite && "fill-ember text-ember")} />
              </button>
            </Tooltip>
            <Button
              variant={note.isPublic ? "forest" : "secondary"}
              size="sm"
              className="rounded-full"
              onClick={() => openShare(note.id)}
            >
              {note.isPublic ? <Globe2 /> : <Share2 />}
              <span className="hidden sm:inline">{note.isPublic ? "Published" : "Share"}</span>
            </Button>
            <Tooltip content="AI co-writer" shortcut={`${mod}J`}>
              <Button variant="primary" size="sm" className="rounded-full" onClick={() => setAiOpen(true)}>
                <Sparkles /> <span className="hidden sm:inline">Ask AI</span>
              </Button>
            </Tooltip>
            <NoteActionsMenu note={note} onDeleted={() => router.replace("/dashboard")} />
          </div>
        </div>
        {editor && (
          <div className="mx-auto max-w-[1100px] px-4 pb-3 sm:px-6">
            <EditorToolbar
              editor={editor}
              onLink={() => setLinkOpen(true)}
              onMath={() => setMathEdit({ kind: "inline", latex: "" })}
              className="mx-auto w-fit max-w-full"
            />
          </div>
        )}
      </div>

      <article className="mx-auto max-w-[760px] px-5 pb-10 pt-8 sm:px-8 sm:pt-14">
        {note.isArchived && (
          <div className="mb-8 flex flex-wrap items-center gap-3 rounded-[24px] border-2 border-line bg-sunken px-5 py-3">
            <p className="flex-1 text-[15px]">This note is archived.</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                void patchNote(note.id, { isArchived: false });
                toast.success("Note restored");
              }}
            >
              <ArchiveRestore /> Restore
            </Button>
          </div>
        )}

        <textarea
          ref={titleEl}
          value={title}
          rows={1}
          onChange={(e) => updateTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || (e.key === "ArrowDown" && e.currentTarget.selectionStart === title.length)) {
              e.preventDefault();
              editor?.commands.focus("start");
            }
          }}
          placeholder="Untitled"
          aria-label="Note title"
          className="w-full resize-none overflow-hidden bg-transparent font-serif text-[44px] leading-[0.98] tracking-[-0.03em] placeholder:text-muted/60 focus:outline-none sm:text-[60px]"
        />

        <div className="mt-6 flex flex-col gap-4 border-b-2 border-stone pb-6 sm:flex-row sm:items-center sm:justify-between">
          <TagPicker note={note} />
          <p className="shrink-0 text-sm text-muted">
            {words.toLocaleString()} words · {readingTime(words)} · Created {formatDate(note.createdAt)}
          </p>
        </div>

        <div className="mt-8">
          {editor ? (
            <>
              <EditorContent editor={editor} />
              <SelectionBubble editor={editor} onAskAI={() => setAiOpen(true)} onLink={() => setLinkOpen(true)} />
              <LinkDialog editor={editor} open={linkOpen} onOpenChange={setLinkOpen} />
              <MathDialog editor={editor} state={mathEdit} onClose={() => setMathEdit(null)} />
            </>
          ) : (
            <div className="note-prose min-h-[50vh] text-muted">Loading editor…</div>
          )}
        </div>
      </article>

      <AIPanel
        open={aiOpen}
        onOpenChange={setAiOpen}
        editor={editor}
        title={title}
        onTitle={updateTitle}
      />
    </div>
  );
}

function SaveStatus({ status, updatedAt }: { status: SaveState; updatedAt: number }) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  const content = {
    pending: { icon: <Waveform bare bars={4} className="h-4 text-muted" />, label: "Editing…" },
    saving: { icon: <Waveform bare bars={4} className="h-4 text-ink" />, label: "Saving…" },
    saved: {
      icon: (
        <span className="grid size-5 place-items-center rounded-full bg-forest text-cream">
          <Check className="size-3" strokeWidth={3} />
        </span>
      ),
      label: `Saved · ${relativeTime(updatedAt)}`,
    },
    offline: { icon: <CloudOff className="size-4" />, label: "Saved on this device" },
    error: { icon: <AlertTriangle className="size-4 text-danger" />, label: "Not saved — retrying on next edit" },
  }[status];

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-9 min-w-0 items-center gap-2 rounded-full border-2 border-stone px-3 text-[13px] font-medium text-muted"
    >
      {content.icon}
      <span className="truncate">{content.label}</span>
    </div>
  );
}
