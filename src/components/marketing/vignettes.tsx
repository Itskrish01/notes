import {
  Check,
  CloudOff,
  Command,
  FileText,
  Globe2,
  Heart,
  Lightbulb,
  Share2,
  ThumbsUp,
  Languages,
  Laptop,
  Link2,
  ScanText,
  Smartphone,
  Sparkles,
  SpellCheck,
  Pin,
  Tablet,
  Wand2,
} from "lucide-react";
import { MiniAvatar, StatusDot } from "@/components/ui/marks";
import { cn } from "@/lib/utils";

/** Shared frame for the small product-UI vignettes inside feature panels. */
function Frame({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative rounded-2xl bg-fog p-2.5 sm:rounded-3xl sm:p-6", className)}>
      {children}
    </div>
  );
}

/** Editor with a selection and the AI bubble menu open on it. */
export function AiVignette() {
  return (
    <Frame>
      <div className="rounded-xl border border-line bg-surface p-4 sm:rounded-2xl sm:p-5">
        <p className="text-[17px] sm:text-[19px] font-semibold tracking-[-0.03em] text-ink">Field notes on slow software</p>
        <p className="mt-3 text-[14px] leading-relaxed text-body">
          Good tools behave like paper.{" "}
          <span className="rounded-[3px] bg-ink/10 text-ink">
            they wait for you and then they get out of the way so that the thinking can happen
          </span>{" "}
          — which is rarer than it sounds.
        </p>
        <div className="mt-3 inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-1">
          {[
            [Wand2, "Improve", true],
            [SpellCheck, "Grammar"],
            [ScanText, "Summarize"],
            [Languages, "Translate"],
          ].map(([Icon, label, on]) => {
            const I = Icon as typeof Wand2;
            return (
              <span
                key={label as string}
                className={cn(
                  "flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium",
                  on ? "bg-primary-tint text-primary" : "text-body"
                )}
              >
                <I className="size-3.5" /> <span className={on ? "" : "hidden sm:inline"}>{label as string}</span>
              </span>
            );
          })}
        </div>
        <div className="mt-3 rounded-xl border border-ink/20 bg-fog p-3.5">
          <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-primary">
            <Sparkles className="size-3.5" /> Improved · 1 credit
          </p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
            They wait patiently, then step aside so the thinking can take centre stage.
          </p>
          <div className="mt-3 flex gap-1.5">
            <span className="whitespace-nowrap rounded-full bg-ink px-3 py-1 text-[12px] font-medium text-canvas">Replace</span>
            <span className="whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1 text-[12px] font-medium text-body">Insert below</span>
            <span className="ml-auto rounded-full px-2 py-1 text-[12px] text-muted">Discard</span>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/** Tag columns and the ⌘K palette. */
export function OrganizeVignette() {
  const cols = [
    { tag: "research", c: "tag-blue", dot: "blue" as const, items: ["Interview synthesis", "Reading list"] },
    { tag: "journal", c: "tag-orange", dot: "orange" as const, items: ["Morning pages", "Weekly review"] },
    { tag: "product", c: "tag-purple", dot: "royal" as const, items: ["Q4 planning", "Launch checklist"] },
  ];
  return (
    <Frame>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {cols.map((col) => (
          <div key={col.tag} className="rounded-xl bg-surface/70 p-1.5 last:hidden sm:rounded-2xl sm:last:block">
            <p className="flex items-center gap-1.5 px-1.5 py-1.5 text-[12px] font-medium text-ink">
              <StatusDot tone={col.dot} /> {col.tag}
            </p>
            <div className="space-y-1.5">
              {col.items.map((t, i) => (
                <div key={t} className="rounded-lg border border-line bg-surface px-2.5 py-2">
                  <p className="text-[12px] font-medium leading-snug text-ink">{t}</p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className={cn("rounded-full px-1.5 py-px text-[10px]", col.c)}>{col.tag}</span>
                    {i === 0 && <Pin className="size-3 fill-current text-ink" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-4 max-w-sm rounded-2xl border border-line bg-surface p-1.5">
        <div className="flex items-center gap-2 rounded-xl bg-fog px-3 py-2 text-[13px]">
          <Command className="size-3.5 text-muted" />
          <span className="text-ink">launch</span>
          <span className="ml-auto rounded-md border border-line bg-surface px-1 font-mono text-[10px] text-muted">⌘K</span>
        </div>
        <div className="mt-1 flex items-center gap-2 rounded-xl bg-ink px-3 py-2 text-[13px] font-medium text-canvas">
          <FileText className="size-3.5" /> Launch checklist
          <span className="ml-auto font-mono text-[10px] opacity-70">↵</span>
        </div>
      </div>
    </Frame>
  );
}

/** Devices staying in sync, one of them offline. */
export function SyncVignette() {
  const rows = [
    { icon: Laptop, d: "MacBook Pro", s: "Saved", t: "just now", tone: "green" as const },
    { icon: Smartphone, d: "iPhone", s: "Synced", t: "2s ago", tone: "green" as const },
    { icon: Tablet, d: "iPad · offline", s: "Queued on device", t: "3 edits", tone: "orange" as const },
  ];
  return (
    <Frame>
      <div className="space-y-2">
        {rows.map((r) => {
          const I = r.icon;
          return (
            <div key={r.d} className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 sm:rounded-2xl sm:px-4 sm:py-3">
              <span className="grid size-9 place-items-center rounded-xl bg-fog text-ink">
                <I className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-medium text-ink">{r.d}</span>
                <span className="flex items-center gap-1.5 text-[12px] text-muted">
                  <StatusDot tone={r.tone} /> {r.s}
                </span>
              </span>
              <span className="ml-auto rounded-full bg-fog px-2 py-0.5 font-mono text-[11px] text-body">{r.t}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-center gap-2 text-[12px] text-muted">
        <CloudOff className="size-3.5" /> Writes land on the device first — the network catches up.
      </div>
    </Frame>
  );
}

/** A published note card with link and reactions. */
export function PublishVignette() {
  return (
    <Frame>
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="bg-midnight px-4 pb-4 pt-5 text-white sm:px-5 sm:pb-5 sm:pt-6">
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium">essay</span>
          <p className="mt-3 text-[20px] font-semibold leading-tight tracking-[-0.03em]">How we write specs</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-white/75">
            <MiniAvatar initials="AM" tone="royal" className="size-5 bg-white text-royal" /> Ana Marín · 4 min read
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-3">
          {(
            [
              [ThumbsUp, 24],
              [Lightbulb, 11],
              [Heart, 9],
            ] as const
          ).map(([Icon, n]) => (
            <span key={n} className="flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[12px] text-ink">
              <Icon className="size-3" /> <span className="font-mono text-[11px] text-body">{n}</span>
            </span>
          ))}
          <Share2 className="ml-auto size-4 text-muted" />
        </div>
      </div>
      <div className="mx-auto mt-3 flex min-w-0 max-w-sm items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-3 pr-1.5">
        <Globe2 className="size-3.5 shrink-0 text-ink" />
        <span className="min-w-0 truncate font-mono text-[11.5px] text-body">n0tez.vercel.app/n/how-we-write</span>
        <span className="ml-auto flex shrink-0 items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11.5px] font-medium text-canvas">
          <Link2 className="size-3" /> Copied
          <Check className="size-3" />
        </span>
      </div>
    </Frame>
  );
}
