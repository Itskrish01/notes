"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { getHTMLFromFragment } from "@tiptap/core";
import DOMPurify from "dompurify";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  Copy,
  Feather,
  Languages,
  ListChecks,
  MessageSquareText,
  Replace,
  ScanText,
  Smile,
  Sparkles,
  SpellCheck,
  Type,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { SheetContent, Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LoadingDots } from "@/components/ui/loading-dots";
import { useWorkspace } from "@/providers/workspace-provider";
import {
  CUSTOM_PROMPT_WORD_LIMIT,
  LANGUAGES,
  TONES,
  type AIAction,
} from "@/lib/ai/actions";
import { AIRequestError, parseSentiment, runAI } from "@/lib/ai-client";
import { countWords, htmlToText } from "@/lib/text";
import { cn } from "@/lib/utils";

type Scope = { from: number; to: number; html: string; isSelection: boolean };

type Result =
  | { kind: "html"; action: AIAction; html: string }
  | { kind: "title"; title: string }
  | { kind: "sentiment"; raw: string };

const ACTION_LABELS: Record<AIAction, string> = {
  generateTitle: "Generate title",
  rephraseContent: "Improve writing",
  fixGrammarAndSpelling: "Fix grammar",
  summarizeContent: "Summarize",
  expandContent: "Expand",
  continueWriting: "Continue writing",
  changeTone: "Change tone",
  translateContent: "Translate",
  extractKeyPoints: "Key points",
  analyzeSentiment: "Analyze tone",
  customPrompt: "Custom prompt",
};


const QUICK: { action: AIAction; icon: typeof Wand2; hint: string }[] = [
  { action: "rephraseContent", icon: Wand2, hint: "Clearer, same voice" },
  { action: "fixGrammarAndSpelling", icon: SpellCheck, hint: "Only corrections" },
  { action: "summarizeContent", icon: ScanText, hint: "About a third" },
  { action: "expandContent", icon: Sparkles, hint: "Twice the detail" },
  { action: "continueWriting", icon: Feather, hint: "Keep going" },
  { action: "extractKeyPoints", icon: ListChecks, hint: "As a list" },
  { action: "generateTitle", icon: Type, hint: "From the content" },
  { action: "analyzeSentiment", icon: Smile, hint: "Sentiment & tone" },
];

export function AIPanel({
  open,
  onOpenChange,
  editor,
  title,
  onTitle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editor: Editor | null;
  title: string;
  onTitle: (title: string) => void;
}) {
  const { credits } = useWorkspace();
  const [scope, setScope] = useState<Scope | null>(null);
  const [running, setRunning] = useState<AIAction | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [language, setLanguage] = useState<string>("Spanish");
  const [prompt, setPrompt] = useState("");
  const [err, setErr] = useState<{ message: string; status: number } | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Capture what the AI should work on at the moment the panel opens.
  useEffect(() => {
    if (!open || !editor) return;
    const { from, to, empty } = editor.state.selection;
    if (!empty && to - from > 1) {
      const html = getHTMLFromFragment(editor.state.doc.slice(from, to).content, editor.schema);
      setScope({ from, to, html, isSelection: true });
    } else {
      setScope({ from: 0, to: editor.state.doc.content.size, html: editor.getHTML(), isSelection: false });
    }
    setResult(null);
    setErr(null);
  }, [open, editor]);

  const scopeWords = useMemo(() => countWords(htmlToText(scope?.html ?? "")), [scope]);
  const promptWords = countWords(prompt);

  async function run(action: AIAction, extra: { targetLanguage?: string; tone?: string; userPrompt?: string } = {}) {
    if (!scope || running) return;
    setRunning(action);
    setErr(null);
    setResult(null);
    try {
      const source = action === "generateTitle" ? editor?.getHTML() ?? scope.html : scope.html;
      const { result: out } = await runAI(action, source, { ...extra, title: title || undefined });
      if (action === "generateTitle") setResult({ kind: "title", title: out });
      else if (action === "analyzeSentiment") setResult({ kind: "sentiment", raw: out });
      else setResult({ kind: "html", action, html: out });
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    } catch (e) {
      const status = e instanceof AIRequestError ? e.status : 0;
      setErr({ message: e instanceof Error ? e.message : "Something went wrong", status });
    } finally {
      setRunning(null);
    }
  }

  function apply(mode: "replace" | "below") {
    if (!editor || !scope || result?.kind !== "html") return;
    const clean = DOMPurify.sanitize(result.html);
    const continuing = result.action === "continueWriting";
    const chain = editor.chain().focus();
    if (mode === "replace" && !continuing) {
      if (scope.isSelection) chain.insertContentAt({ from: scope.from, to: scope.to }, clean).run();
      else chain.setContent(clean, { emitUpdate: true }).run();
    } else {
      const at = scope.isSelection ? scope.to : editor.state.doc.content.size;
      chain.insertContentAt(at, clean).run();
    }
    onOpenChange(false);
    toast.success(mode === "replace" && !continuing ? "Replaced with AI version" : "Inserted", {
      action: { label: "Undo", onClick: () => editor.chain().focus().undo().run() },
    });
  }

  const busy = !!running;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent aria-describedby={undefined}>
        <div className="flex items-center justify-between gap-3 border-b border-line bg-[linear-gradient(180deg,var(--wash),var(--surface))] px-5 py-4">
          <div>
            <DialogPrimitive.Title className="flex items-center gap-2 text-[16px] font-semibold text-ink">
              <span className="grid size-7 place-items-center rounded-lg bg-primary text-white">
                <Sparkles className="size-3.5" />
              </span>
              AI co-writer
            </DialogPrimitive.Title>
            <p className="mt-0.5 text-caption text-muted">
              {scope?.isSelection ? (
                <>Working on your <strong className="font-medium text-text">selection</strong> · {scopeWords} words</>
              ) : (
                <>Working on the <strong className="font-medium text-text">whole note</strong> · {scopeWords} words</>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href="/dashboard/billing"
              className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 font-mono text-[11.5px] font-medium shadow-sm hover:border-primary/40"
            >
              <span className={cn("size-1.5 rounded-full", (credits ?? 1) <= 5 ? "bg-coral" : "bg-primary")} />
              {credits ?? "—"}
            </Link>
            <DialogPrimitive.Close className="grid size-8 place-items-center rounded-full text-muted hover:bg-hover hover:text-ink" aria-label="Close">
              <X className="size-4" />
            </DialogPrimitive.Close>
          </div>
        </div>

        <div className="thin-scrollbar flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Result */}
          {(running || result || err) && (
            <div ref={resultRef} className="animate-rise">
              {running && (
                <div className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-primary-tint px-4 py-3.5 text-primary">
                  <Sparkles className="size-4 animate-pulse" />
                  <div className="flex-1">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      {ACTION_LABELS[running]} <LoadingDots />
                    </p>
                    <p className="text-caption opacity-70">Usually a few seconds</p>
                  </div>
                </div>
              )}

              {err && (
                <div className="rounded-2xl border border-danger/30 bg-danger-tint p-4">
                  <p className="text-sm font-medium text-danger">{err.message}</p>
                  {err.status === 402 && (
                    <Button asChild variant="primary" size="sm" className="mt-3">
                      <Link href="/dashboard/billing">Get more credits</Link>
                    </Button>
                  )}
                </div>
              )}

              {result?.kind === "title" && (
                <div className="rounded-2xl border border-primary/30 bg-primary-tint p-5">
                  <p className="text-caption font-medium text-primary">Suggested title</p>
                  <p className="mt-1.5 text-[22px] font-semibold leading-tight tracking-[-0.03em] text-ink">{result.title}</p>
                  <div className="mt-4 flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        onTitle(result.title);
                        onOpenChange(false);
                        toast.success("Title updated");
                      }}
                    >
                      <Check /> Use title
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => run("generateTitle")}>
                      Try another
                    </Button>
                  </div>
                </div>
              )}

              {result?.kind === "sentiment" && <SentimentCard raw={result.raw} />}

              {result?.kind === "html" && (
                <div className="overflow-hidden rounded-2xl border border-primary/30 bg-surface shadow-glow">
                  <div className="flex items-center justify-between border-b border-line bg-primary-tint/60 px-4 py-2">
                    <p className="flex items-center gap-1.5 text-caption font-medium text-primary">
                      <Sparkles className="size-3.5" />
                      {ACTION_LABELS[result.action]}
                    </p>
                    <button
                      onClick={() => {
                        void navigator.clipboard.writeText(htmlToText(result.html));
                        toast.success("Copied");
                      }}
                      className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink"
                      aria-label="Copy result"
                    >
                      <Copy className="size-4" />
                    </button>
                  </div>
                  <div
                    className="note-prose thin-scrollbar max-h-[42vh] overflow-y-auto px-4 py-3 !text-[15px]"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(result.html) }}
                  />
                  <div className="flex flex-wrap gap-1.5 border-t border-line p-2.5">
                    {result.action !== "continueWriting" && (
                      <Button variant="primary" size="sm" onClick={() => apply("replace")}>
                        <Replace /> Replace {scope?.isSelection ? "selection" : "note"}
                      </Button>
                    )}
                    <Button
                      variant={result.action === "continueWriting" ? "primary" : "outline"}
                      size="sm"
                      onClick={() => apply("below")}
                    >
                      <ArrowDownToLine /> Insert {scope?.isSelection ? "after" : "below"}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setResult(null)}>
                      Discard
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick actions */}
          <section>
            <p className="mb-2 text-caption font-medium text-muted">Write & rewrite</p>
            <div className="grid grid-cols-2 gap-2">
              {QUICK.map(({ action, icon: Icon, hint }) => (
                <button
                  key={action}
                  disabled={busy}
                  onClick={() => run(action)}
                  className={cn(
                    "group flex items-center gap-2.5 rounded-2xl border border-line bg-surface p-2.5 text-left shadow-sm transition-[border-color,box-shadow] duration-150 hover:border-primary/40 hover:shadow-glow disabled:opacity-50",
                    running === action && "border-primary bg-primary-tint"
                  )}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary-tint text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium leading-tight">{ACTION_LABELS[action]}</span>
                    <span className="mt-0.5 block truncate text-caption text-muted">{hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Tone */}
          <section>
            <p className="mb-2 text-caption font-medium text-muted">Change tone</p>
            <div className="flex flex-wrap gap-2">
              {TONES.map((tone) => (
                <button
                  key={tone}
                  disabled={busy}
                  onClick={() => run("changeTone", { tone })}
                  className="h-8 rounded-full border border-line bg-surface px-3.5 text-sm font-medium capitalize shadow-sm transition-colors duration-150 hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  {tone}
                </button>
              ))}
            </div>
          </section>

          {/* Translate */}
          <section>
            <p className="mb-2 text-caption font-medium text-muted">Translate</p>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Languages className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="h-10 w-full appearance-none rounded-full border border-line bg-surface pl-9 pr-3 text-sm shadow-sm focus:border-azure focus:shadow-[0_0_0_4px_rgba(0,153,255,0.15)] focus:outline-none"
                  aria-label="Target language"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
              <Button variant="outline" disabled={busy} onClick={() => run("translateContent", { targetLanguage: language })}>
                Translate
              </Button>
            </div>
          </section>

          {/* Custom */}
          <section>
            <p className="mb-2 text-caption font-medium text-muted">Ask anything</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (prompt.trim() && promptWords <= CUSTOM_PROMPT_WORD_LIMIT) run("customPrompt", { userPrompt: prompt.trim() });
              }}
              className="rounded-2xl border border-line bg-surface p-1.5 shadow-sm transition-[border-color,box-shadow] duration-200 focus-within:border-azure focus-within:shadow-[0_0_0_4px_rgba(0,153,255,0.15)]"
            >
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }
                }}
                rows={3}
                placeholder="“Turn this into a checklist”, “make it warmer”, “add a conclusion”…"
                className="w-full resize-none bg-transparent px-2 py-1.5 text-sm placeholder:text-muted focus:outline-none"
              />
              <div className="flex items-center justify-between px-2 pb-1">
                <span className={cn("text-caption", promptWords > CUSTOM_PROMPT_WORD_LIMIT ? "text-danger" : "text-muted")}>
                  <MessageSquareText className="mr-1 inline size-3.5" />
                  {promptWords}/{CUSTOM_PROMPT_WORD_LIMIT} words
                </span>
                <Button
                  type="submit"
                  variant="primary"
                  size="icon-sm"
                  disabled={busy || !prompt.trim() || promptWords > CUSTOM_PROMPT_WORD_LIMIT}
                  aria-label="Run prompt"
                >
                  <ArrowRight />
                </Button>
              </div>
            </form>
          </section>

          <p className="pb-2 text-caption text-muted">
            Each action uses one credit. Results are previews — nothing changes until you choose Replace or Insert.
          </p>
        </div>
      </SheetContent>
    </Dialog>
  );
}

function SentimentCard({ raw }: { raw: string }) {
  const data = parseSentiment(raw);
  if (!data) {
    return <div className="rounded-2xl border border-line p-4 text-sm">{raw}</div>;
  }
  const tone =
    data.sentiment === "positive"
      ? "bg-mint"
      : data.sentiment === "negative"
        ? "bg-coral"
        : "bg-amber";
  return (
    <div className="rounded-2xl bg-midnight p-5 text-white">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-sm font-medium capitalize">
          <span className={cn("size-1.5 rounded-full", tone)} />
          {data.sentiment}
        </span>
        <span className="text-sm text-white/70">{data.tone}</span>
      </div>
      <p className="mt-3 text-[20px] leading-snug">{data.summary}</p>
      {data.indicators.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {data.indicators.map((i) => (
            <span key={i} className="rounded-full bg-white/10 px-2.5 py-1 text-caption">
              “{i}”
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
