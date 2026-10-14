"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Command,
  FileText,
  Globe2,
  Hash,
  Home,
  Languages,
  ScanText,
  Search,
  Sparkles,
  SpellCheck,
  Star,
} from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import { MiniAvatar, StatusDot, type DotTone } from "@/components/ui/marks";
import { cn } from "@/lib/utils";

const COLUMNS: {
  title: string;
  tone: DotTone;
  notes: { title: string; tag: string; tagTone: string; who: string; whoTone: DotTone; ago: string; star?: boolean }[];
}[] = [
  {
    title: "Ideas",
    tone: "blue",
    notes: [
      { title: "Offline-first sync notes", tag: "research", tagTone: "tag-blue", who: "KS", whoTone: "royal", ago: "2m" },
      { title: "Podcast outline — ep. 12", tag: "content", tagTone: "tag-pink", who: "AM", whoTone: "red", ago: "1h" },
    ],
  },
  {
    title: "Drafting",
    tone: "orange",
    notes: [
      { title: "Q4 product memo", tag: "product", tagTone: "tag-orange", who: "JL", whoTone: "orange", ago: "12m", star: true },
      { title: "Onboarding email sequence", tag: "growth", tagTone: "tag-green", who: "KS", whoTone: "royal", ago: "3h" },
    ],
  },
  {
    title: "Polishing",
    tone: "royal",
    notes: [{ title: "Field notes on slow software", tag: "essay", tagTone: "tag-purple", who: "RN", whoTone: "green", ago: "just now", star: true }],
  },
  {
    title: "Published",
    tone: "green",
    notes: [
      { title: "How we write specs", tag: "team", tagTone: "tag-gray", who: "AM", whoTone: "red", ago: "2d" },
      { title: "Reading list 2026", tag: "personal", tagTone: "tag-yellow", who: "JL", whoTone: "orange", ago: "5d" },
    ],
  },
];

const AI_DEMOS = [
  {
    icon: ScanText,
    label: "Summarize",
    out: "Calm tools respect attention: they work offline, stay quiet, and let you write before you organise.",
  },
  {
    icon: Languages,
    label: "Translate · ES",
    out: "Las buenas herramientas son como el papel: te esperan y luego se apartan para que pienses.",
  },
  {
    icon: SpellCheck,
    label: "Fix grammar",
    out: "Their roadmap was ambitious, but the team delivered every milestone on time.",
  },
];

function useTypewriter(text: string, speed = 18) {
  const [shown, setShown] = useState("");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text);
      return;
    }
    setShown("");
    let i = 0;
    const t = setInterval(() => {
      i += 2;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(t);
    }, speed);
    return () => clearInterval(t);
  }, [text, speed]);
  return shown;
}

function AICard({ className }: { className?: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % AI_DEMOS.length), 4200);
    return () => clearInterval(t);
  }, []);
  const demo = AI_DEMOS[step];
  const typed = useTypewriter(demo.out);
  const done = typed.length >= demo.out.length;

  return (
    <div className={cn("w-[300px] rounded-2xl border border-line bg-surface p-3 shadow-float", className)}>
      <div className="flex items-center justify-between px-1">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
          <Sparkles className="size-3.5 text-primary" /> AI co-writer
        </p>
        <span className="rounded-full bg-fog px-2 py-0.5 font-mono text-[11px] font-medium text-body">42 credits</span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1">
        {AI_DEMOS.map((d, i) => {
          const Icon = d.icon;
          return (
            <span
              key={d.label}
              className={cn(
                "flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium transition-colors duration-300",
                i === step ? "border-primary bg-primary-tint text-primary" : "border-line text-body"
              )}
            >
              <Icon className="size-3" /> {d.label}
            </span>
          );
        })}
      </div>
      <div className="mt-2.5 rounded-xl border border-line bg-canvas p-3">
        <p className="text-[12.5px] leading-relaxed text-text">
          {typed}
          {!done && <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-caret bg-primary" />}
        </p>
        <div className={cn("mt-2.5 flex gap-1.5 transition-opacity duration-300", done ? "opacity-100" : "opacity-0")}>
          <span className="rounded-full border border-primary px-2.5 py-1 text-[11px] font-medium text-primary">Replace</span>
          <span className="rounded-full bg-fog px-2.5 py-1 text-[11px] font-medium text-body">Insert below</span>
        </div>
      </div>
    </div>
  );
}

function CommandCard({ className }: { className?: string }) {
  const typed = useTypewriter("q4 memo", 110);
  return (
    <div className={cn("w-[250px] rounded-2xl border border-line bg-surface p-2 shadow-float", className)}>
      <div className="flex items-center gap-2 rounded-xl bg-fog px-2.5 py-2 text-[12.5px]">
        <Search className="size-3.5 text-muted" />
        <span className="text-text">
          {typed}
          <span className="ml-px inline-block h-3 w-px translate-y-0.5 animate-caret bg-primary" />
        </span>
        <span className="ml-auto rounded-md border border-line bg-surface px-1 font-mono text-[10px] text-muted">⌘K</span>
      </div>
      <div className="mt-1.5 flex items-center gap-2 rounded-xl bg-primary-tint px-2.5 py-2 text-[12.5px] font-medium text-primary">
        <FileText className="size-3.5" /> Q4 product memo
        <Star className="ml-auto size-3 fill-amber text-amber" />
      </div>
      <div className="flex items-center gap-2 px-2.5 py-2 text-[12.5px] text-body">
        <Command className="size-3.5 text-muted" /> New note in #product
      </div>
    </div>
  );
}

function SavedToast({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-4 shadow-float", className)}>
      <span className="grid size-6 place-items-center rounded-full bg-mint/15 text-[#0f9d24]">
        <Check className="size-3.5" strokeWidth={3} />
      </span>
      <span className="text-[12.5px] font-medium text-ink">Saved · synced to 3 devices</span>
    </div>
  );
}

/** The hero's product stage: a notes board plus live floating cards. */
export function HeroStage() {
  return (
    <div className="relative mx-auto max-w-[1160px]">
      {/* glow */}
      <div aria-hidden className="pointer-events-none absolute -inset-x-10 -top-10 bottom-0 rounded-[64px] bg-[radial-gradient(60%_60%_at_50%_30%,rgba(20,90,255,0.18),transparent)]" />

      <div className="relative overflow-hidden rounded-[22px] border border-white/70 bg-white/60 p-2 shadow-mock backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:rounded-[28px] sm:p-2.5">
        <div className="overflow-hidden rounded-[16px] border border-line bg-canvas sm:rounded-[20px]">
          {/* window bar */}
          <div className="flex h-10 items-center gap-2 border-b border-line bg-surface px-4">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
            <div className="mx-auto hidden h-6 items-center gap-1.5 rounded-full bg-fog px-3 font-mono text-[11px] text-muted sm:flex">
              <Globe2 className="size-3" /> n0tez.vercel.app/dashboard
            </div>
          </div>

          <div className="grid grid-cols-1 md:min-h-[420px] md:grid-cols-[200px_1fr]">
            {/* sidebar */}
            <aside className="hidden flex-col gap-0.5 border-r border-line bg-surface p-3 text-[13px] md:flex">
              <div className="mb-3 flex items-center gap-2 px-1.5 font-semibold text-ink">
                <LogoMark className="size-6" /> notes ai
              </div>
              <div className="mb-2 flex items-center gap-2 rounded-full border border-line px-2.5 py-1.5 text-muted">
                <Search className="size-3.5" /> Search
                <span className="ml-auto font-mono text-[10px]">⌘K</span>
              </div>
              {[
                { l: "All notes", i: Home, c: 24, a: true },
                { l: "Favorites", i: Star, c: 6 },
                { l: "Published", i: Globe2, c: 3 },
              ].map(({ l, i: Icon, c, a }) => (
                <div key={l} className={cn("flex items-center gap-2 rounded-full px-2.5 py-1.5", a ? "bg-primary-tint font-medium text-primary" : "text-body")}>
                  <Icon className="size-3.5" /> {l}
                  <span className="ml-auto font-mono text-[11px] opacity-60">{c}</span>
                </div>
              ))}
              <p className="mb-1 mt-4 px-2.5 text-[11px] font-medium text-muted">Tags</p>
              {[
                ["research", "tag-blue"],
                ["product", "tag-orange"],
                ["essay", "tag-purple"],
                ["growth", "tag-green"],
              ].map(([t, c]) => (
                <div key={t} className="flex items-center gap-2 px-2.5 py-1 text-body">
                  <Hash className="size-3 opacity-50" />
                  <span className={cn("rounded-full px-2 py-px text-[11.5px]", c)}>{t}</span>
                </div>
              ))}
              <div className="mt-auto rounded-xl border border-line p-2.5">
                <p className="flex items-center justify-between text-[11px] text-muted">
                  AI credits <span className="font-mono text-[13px] font-medium text-ink">42</span>
                </p>
                <div className="mt-1.5 h-1 rounded-full bg-fog">
                  <div className="h-full w-[84%] rounded-full bg-primary" />
                </div>
              </div>
            </aside>

            {/* board */}
            <div className="min-w-0 p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[12px] text-muted">Tuesday, October 14</p>
                  <p className="text-[22px] font-semibold tracking-[-0.03em] text-ink">Good morning, Krish</p>
                </div>
                <span className="hidden rounded-full border border-primary px-3 py-1.5 text-[12px] font-medium text-primary sm:inline-flex">
                  + New note
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                {COLUMNS.map((col, ci) => (
                  <div key={col.title} className={cn("rounded-2xl bg-fog/70 p-2", ci > 1 && "hidden lg:block")}>
                    <div className="flex items-center gap-1.5 px-1.5 pb-2 pt-1 text-[12px] font-medium text-ink">
                      <StatusDot tone={col.tone} /> {col.title}
                      <span className="ml-auto font-mono text-[11px] text-primary">{col.notes.length}</span>
                    </div>
                    <div className="space-y-2">
                      {col.notes.map((n) => (
                        <div key={n.title} className="rounded-lg border border-line bg-surface px-3 py-2.5 shadow-sm">
                          <div className="flex items-start gap-1.5">
                            <p className="text-[12.5px] font-medium leading-snug text-ink">{n.title}</p>
                            {n.star && <Star className="ml-auto mt-0.5 size-3 shrink-0 fill-amber text-amber" />}
                          </div>
                          <span className={cn("mt-2 rounded-full px-2 py-px text-[11px]", n.tagTone)}>{n.tag}</span>
                          <div className="mt-2 flex items-center justify-between">
                            <MiniAvatar initials={n.who} tone={n.whoTone} className="size-5 text-[9px]" />
                            <span className="rounded-full bg-fog px-1.5 py-0.5 font-mono text-[10px] text-muted">{n.ago}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* floating live cards */}
      <AICard className="absolute -right-6 top-[150px] hidden animate-float lg:block xl:-right-16" />
      <CommandCard className="absolute -bottom-8 -left-10 hidden animate-float [animation-delay:-3s] lg:block xl:-left-16" />
      <SavedToast className="absolute -top-5 left-1/2 hidden -translate-x-1/2 animate-pop sm:flex" />
      <div className="mt-4 flex justify-center lg:hidden">
        <AICard />
      </div>
    </div>
  );
}
