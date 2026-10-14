"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getDoc } from "firebase/firestore";
import { useEditorState } from "@tiptap/react";
import {
  AlertTriangle,
  AlignLeft,
  ArchiveRestore,
  CalendarDays,
  ChevronRight,
  Clock,
  CloudOff,
  Globe2,
  Lock,
  Sparkles,
  Star,
  Tags,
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
import { LoadingDots } from "@/components/ui/loading-dots";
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
      <div className="mx-auto max-w-[720px] px-5 pt-16">
        <EmptyState
          icon={<AlertTriangle />}
          title="Note not found"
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
    onAskAI: () => setAiOpen(true),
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
    <div className="relative min-h-dvh bg-canvas">
      {/* Top bar */}
      <div className="sticky top-14 z-30 border-b border-line/70 bg-canvas/80 backdrop-blur-xl lg:top-0">
        <div className="flex h-14 items-center gap-1 px-3 lg:pl-14 lg:pr-4">
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-0.5 text-sm">
            <Link href="/dashboard" className="shrink-0 rounded-full px-2.5 py-1 text-body hover:bg-hover hover:text-primary">
              Notes
            </Link>
            <ChevronRight className="size-3.5 shrink-0 text-muted" />
            <span className="truncate px-1.5 py-1 font-medium text-ink">{title || "Untitled"}</span>
          </nav>
          <SaveStatus status={status} updatedAt={note.updatedAt} />

          <div className="ml-auto flex shrink-0 items-center gap-1">
            <Button variant={note.isPublic ? "tint" : "ghost"} size="sm" onClick={() => openShare(note.id)}>
              {note.isPublic && <Globe2 />}
              {note.isPublic ? "Published" : "Share"}
            </Button>
            <Tooltip content={note.isFavorite ? "Remove from favorites" : "Add to favorites"}>
              <button
                onClick={() => void patchNote(note.id, { isFavorite: !note.isFavorite })}
                className="grid size-8 place-items-center rounded-full text-body hover:bg-hover hover:text-ink"
                aria-pressed={note.isFavorite}
                aria-label="Favorite"
              >
                <Star className={cn("size-[18px]", note.isFavorite && "fill-amber text-amber")} />
              </button>
            </Tooltip>
            <Tooltip content="AI co-writer" shortcut={`${mod}J`}>
              <Button variant="primary" size="sm" className="ml-0.5" onClick={() => setAiOpen(true)}>
                <Sparkles /> <span className="hidden sm:inline">Ask AI</span>
              </Button>
            </Tooltip>
            <NoteActionsMenu note={note} className="size-8" onDeleted={() => router.replace("/dashboard")} />
          </div>
        </div>
        {editor && (
          <div className="hidden justify-center px-4 pb-2.5 md:flex">
            <EditorToolbar
              editor={editor}
              onLink={() => setLinkOpen(true)}
              onMath={() => setMathEdit({ kind: "inline", latex: "" })}
              className="w-fit max-w-full"
            />
          </div>
        )}
      </div>

      {note.isArchived && (
        <div className="mx-auto mt-4 flex max-w-[860px] flex-wrap items-center justify-center gap-3 rounded-full border border-amber/40 bg-amber/10 px-4 py-2 text-sm text-text">
          <span className="size-1.5 rounded-full bg-amber" /> This note is in your archive.
          <button
            onClick={() => {
              void patchNote(note.id, { isArchived: false });
              toast.success("Note restored");
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-surface px-3 py-0.5 font-medium text-primary hover:bg-primary-tint"
          >
            <ArchiveRestore className="size-3.5" /> Restore
          </button>
        </div>
      )}

      <div className="px-0 pb-16 sm:px-4 sm:pt-6 lg:px-8">
      <article className="mx-auto max-w-[860px] bg-surface px-6 pb-16 pt-10 sm:rounded-[32px] sm:border sm:border-line sm:px-16 sm:pt-16 sm:shadow-card">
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
          className="w-full resize-none overflow-hidden bg-transparent text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] text-ink placeholder:text-line-strong focus:outline-none sm:text-[44px]"
        />

        {/* Properties */}
        <div className="mt-6 space-y-0.5 rounded-2xl bg-fog/60 p-2 text-sm">
          <Property icon={Tags} label="Tags">
            <TagPicker note={note} />
          </Property>
          <Property icon={CalendarDays} label="Created">
            <span className="px-1.5 text-text">{formatDate(note.createdAt)}</span>
          </Property>
          <Property icon={Clock} label="Last edited">
            <span className="px-1.5 text-text">{relativeTime(note.updatedAt)}</span>
          </Property>
          <Property icon={AlignLeft} label="Length">
            <span className="px-1.5 text-text">
              {words.toLocaleString()} words · {readingTime(words)}
            </span>
          </Property>
          <Property icon={note.isPublic ? Globe2 : Lock} label="Visibility">
            <button
              onClick={() => openShare(note.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-caption font-medium transition-colors",
                note.isPublic ? "border-mint/40 bg-mint/10 text-[#0f9d24]" : "border-line bg-surface text-body hover:border-line-strong"
              )}
            >
              <span className={cn("size-1.5 rounded-full", note.isPublic ? "bg-mint" : "bg-muted")} />
              {note.isPublic ? "Published" : "Private"}
            </button>
          </Property>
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
      </div>

      <AIPanel open={aiOpen} onOpenChange={setAiOpen} editor={editor} title={title} onTitle={updateTitle} />
    </div>
  );
}

function Property({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Tags;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-9 items-center rounded-xl px-2">
      <div className="flex w-32 shrink-0 items-center gap-2 text-muted sm:w-40">
        <Icon className="size-4" /> {label}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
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
    pending: { icon: <span className="size-1.5 rounded-full bg-amber" />, label: "Editing" },
    saving: { icon: <LoadingDots className="text-muted" />, label: "Saving" },
    saved: { icon: <span className="size-1.5 rounded-full bg-mint" />, label: `Saved · ${relativeTime(updatedAt)}` },
    offline: { icon: <CloudOff className="size-3.5" />, label: "Saved on this device" },
    error: { icon: <AlertTriangle className="size-3.5 text-danger" />, label: "Couldn't save — will retry" },
  }[status];

  return (
    <div role="status" aria-live="polite" className="ml-2 hidden min-w-0 items-center gap-1.5 rounded-full bg-fog px-2.5 py-1 text-caption text-muted sm:flex">
      {content.icon}
      <span className="truncate">{content.label}</span>
    </div>
  );
}
