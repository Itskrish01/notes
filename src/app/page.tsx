import Link from "next/link";
import {
  ArrowRight,
  Check,
  CloudOff,
  Command,
  Globe2,
  Hash,
  Languages,
  ListChecks,
  ScanText,
  Sigma,
  Smile,
  Sparkles,
  SpellCheck,
  Star,
  Type,
  Wand2,
} from "lucide-react";
import { NavPill } from "@/components/marketing/nav-pill";
import { ProductMock } from "@/components/marketing/product-mock";
import { SiteFooter } from "@/components/marketing/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CharacterMark, CharacterRow, Doodle, HighlightPill } from "@/components/ui/marks";
import { LoadingDots } from "@/components/ui/loading-dots";

const AI_ACTIONS = [
  { icon: Wand2, title: "Improve writing", body: "Clearer wording, same voice." },
  { icon: SpellCheck, title: "Fix grammar", body: "Corrections only — nothing rewritten." },
  { icon: ScanText, title: "Summarize", body: "The few lines that matter." },
  { icon: Sparkles, title: "Expand", body: "Turn a bullet into a paragraph." },
  { icon: Languages, title: "Translate", body: "25 languages, formatting kept." },
  { icon: ListChecks, title: "Key points", body: "Takeaways as a tidy list." },
  { icon: Type, title: "Title it", body: "A crisp title from your content." },
  { icon: Smile, title: "Read the tone", body: "Sentiment before you hit send." },
];

const DOTS = ["bg-marigold", "bg-coral", "bg-sky", "bg-midnight"];

function SectionHeading({
  eyebrow,
  title,
  sub,
  center,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  sub?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="text-[15px] font-semibold text-primary">{eyebrow}</p>}
      <h2 className="mt-2 text-display-sm font-semibold text-balance">{title}</h2>
      {sub && <p className="mt-4 font-serif text-[19px] leading-[1.56] text-body text-pretty">{sub}</p>}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      <NavPill />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-14 text-center sm:px-8 sm:pt-20">
          <CharacterRow />
          <h1 className="relative mx-auto mt-8 max-w-5xl animate-rise text-display-lg font-bold text-balance">
            Write it down.
            <br />
            Let AI <HighlightPill>polish</HighlightPill> it.
            <Doodle kind="sparkle" className="absolute -right-2 -top-4 hidden size-8 animate-bob text-marigold md:block" />
            <Doodle kind="squiggle" className="absolute -left-6 bottom-2 hidden size-10 text-coral md:block" />
          </h1>
          <p className="mx-auto mt-6 max-w-xl animate-rise font-serif text-[20px] leading-[1.56] text-body [animation-delay:80ms]">
            A warm, fast notebook with a co-writer built in. Draft freely, then summarize, translate or
            polish in one click — synced everywhere, even offline.
          </p>
          <div className="mt-8 flex animate-rise flex-wrap justify-center gap-2 [animation-delay:140ms]">
            <Button asChild variant="primary" size="lg">
              <Link href="/register">Get Notes AI free</Link>
            </Button>
            <Button asChild variant="tint" size="lg">
              <a href="#ai">See the AI co-writer</a>
            </Button>
          </div>
          <p className="mt-4 text-sm text-ink/45">Free forever · 50 AI credits included · No card</p>

          <div className="relative mx-auto mt-14 max-w-[1180px] animate-rise [animation-delay:200ms]">
            <ProductMock />
          </div>
        </section>

        {/* ----------------------------------------------------- Built with */}
        <section aria-label="Built with" className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8">
          <p className="text-center text-sm text-ink/45">Built on tools you can trust</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-[22px] font-bold tracking-[-0.02em] text-ink/60">
            <span>Firebase</span>
            <span>Groq</span>
            <span>Tiptap</span>
            <span className="font-serif font-normal italic">KaTeX</span>
            <span>Next.js</span>
          </div>
        </section>

        {/* -------------------------------------------- Feature block: AI */}
        <section id="ai" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-20 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="AI co-writer"
                title="Notes that write back."
                sub="Select a sentence or run it on the whole page. Every result is a preview — replace, insert, or discard. You stay the author."
              />
              <ul className="mt-8 grid gap-2 sm:grid-cols-2">
                {AI_ACTIONS.map(({ icon: Icon, title, body }, i) => (
                  <li key={title} className="flex gap-3 rounded-xl border border-line bg-surface p-4">
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${DOTS[i % 4]} ${i % 4 === 3 || i % 4 === 1 ? "text-white" : "text-black"}`}>
                      <Icon className="size-4" />
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold">{title}</span>
                      <span className="block text-sm text-body">{body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative rounded-xl bg-marigold p-6 sm:p-10">
              <div className="rounded-xl bg-white p-5 text-black shadow-mock">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">AI co-writer</p>
                  <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-caption font-medium">42 credits</span>
                </div>
                <p className="mt-1 text-sm text-black/50">Working on your selection · 64 words</p>
                <div className="mt-4 rounded-lg border border-black/[0.08]">
                  <p className="border-b border-black/[0.06] px-4 py-2 text-caption font-medium text-black/45">Improve writing</p>
                  <p className="px-4 py-3 text-[15px] leading-relaxed">
                    Good tools behave like paper — they wait patiently, then step aside so the thinking can take centre stage.
                  </p>
                  <div className="flex gap-2 border-t border-black/[0.06] p-3">
                    <span className="rounded-lg bg-[#0075de] px-3 py-1.5 text-sm font-medium text-white">Replace selection</span>
                    <span className="rounded-lg bg-[#e6f3fe] px-3 py-1.5 text-sm font-medium text-[#0075de]">Insert after</span>
                  </div>
                </div>
              </div>
              <CharacterMark variant={4} className="absolute -bottom-5 -left-4 animate-bob" size={48} />
            </div>
          </div>
        </section>

        {/* -------------------------------------- Feature block: organise */}
        <section id="features" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-20 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="relative order-2 rounded-xl bg-coral p-6 sm:p-10 lg:order-1">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { tag: "research", c: "tag-blue", items: ["Interview synthesis", "Reading list"] },
                  { tag: "journal", c: "tag-yellow", items: ["Morning pages", "Weekly review"] },
                  { tag: "product", c: "tag-pink", items: ["Q3 planning", "Launch checklist"] },
                ].map((col) => (
                  <div key={col.tag} className="rounded-lg bg-white/90 p-2 text-black shadow-mock">
                    <span className={`rounded px-1.5 py-0.5 text-caption font-medium ${col.c}`}>{col.tag}</span>
                    <div className="mt-2 space-y-1.5">
                      {col.items.map((t, i) => (
                        <div key={t} className="rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[13px] font-medium">
                          {i === 0 && <Star className="mb-1 size-3 fill-[#ffb110] text-[#ffb110]" />}
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-white px-3 py-2.5 text-sm text-black shadow-mock">
                <Command className="size-4 text-black/50" />
                <span className="text-black/45">Search notes, tags and actions…</span>
                <span className="ml-auto rounded bg-black/[0.05] px-1.5 text-caption text-black/50">⌘K</span>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <SectionHeading
                eyebrow="Organize"
                title="Tags, not folders."
                sub="Favorites, tags, an archive and a ⌘K command palette keep hundreds of notes one keystroke away."
              />
              <div className="mt-8 flex flex-wrap gap-2">
                {[
                  [Hash, "Colour-coded tags"],
                  [Star, "Favorites"],
                  [Command, "⌘K palette"],
                  [Globe2, "Public links"],
                ].map(([Icon, label]) => {
                  const I = Icon as typeof Hash;
                  return (
                    <Badge key={label as string} variant="outline" className="py-2">
                      <I /> {label as string}
                    </Badge>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------ Feature block: sync */}
        <section className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="Realtime"
                title="Offline-first. Everywhere at once."
                sub="Every keystroke saves to your device first, then syncs through Firebase. Open a second tab or your phone — it's already there."
              />
            </div>
            <div className="relative rounded-xl bg-sky p-6 sm:p-10">
              <div className="grid gap-3">
                {[
                  { d: "MacBook", s: "Saved · just now" },
                  { d: "iPhone", s: "Synced · 2s ago" },
                  { d: "Offline tab", s: "Saved on this device" },
                ].map((row, i) => (
                  <div key={row.d} className="flex items-center gap-3 rounded-lg bg-white px-4 py-3 text-black shadow-mock">
                    <span className={`grid size-6 place-items-center rounded-full ${i < 2 ? "bg-[#0075de] text-white" : "bg-black/[0.06] text-black/60"}`}>
                      {i < 2 ? <Check className="size-3.5" strokeWidth={3} /> : <CloudOff className="size-3.5" />}
                    </span>
                    <span className="font-medium">{row.d}</span>
                    <span className="ml-auto text-sm text-black/50">{row.s}</span>
                  </div>
                ))}
              </div>
              <Doodle kind="flower" className="absolute -right-3 -top-3 size-10 animate-bob text-marigold" />
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- 2x2 grid */}
        <section id="how" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-20 sm:px-8">
          <SectionHeading center title="Ask your co-writer anything." sub="Beyond the one-click actions, custom prompts work on any note — or any selection." />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-xl bg-midnight p-8 text-white md:col-span-2 sm:p-10">
              <div className="grid items-center gap-8 md:grid-cols-[1fr_1.1fr]">
                <div>
                  <p className="text-heading font-semibold">Or just ask.</p>
                  <p className="mt-3 max-w-md text-[16px] text-white/70">
                    “Turn this into a checklist.” “Make it sound warmer.” “Explain it like I&apos;m five.” Up to 50 words, applied to exactly what you selected.
                  </p>
                </div>
                <div className="rounded-xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                  <div className="rounded-lg bg-white/[0.08] px-4 py-3 text-[15px] text-white/90">Turn this into a checklist for Monday</div>
                  <div className="mt-3 flex items-center gap-2 px-1 text-sm text-white/60">
                    <Sparkles className="size-4 text-sky" /> Thinking <LoadingDots />
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-line bg-surface p-8">
              <Languages className="size-6 text-primary" />
              <p className="mt-6 text-heading-sm font-semibold">Translate into 25 languages</p>
              <p className="mt-2 text-[15px] text-body">Headings, lists and links survive the trip. Code and LaTeX stay untouched.</p>
            </div>
            <div className="rounded-xl border border-line bg-surface p-8">
              <Sigma className="size-6 text-coral" />
              <p className="mt-6 text-heading-sm font-semibold">Math, code and checklists</p>
              <p className="mt-2 text-[15px] text-body">
                KaTeX equations with <code className="rounded bg-active px-1 text-[13px]">$$x^2$$</code>, highlighted code blocks, and tasks you can tick off.
              </p>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- Stats */}
        <section className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { k: "1 click", v: "to summarize any note — or ⌘J" },
              { k: "25", v: "languages, formatting preserved" },
              { k: "50", v: "free AI credits on sign-up" },
            ].map((s) => (
              <div key={s.k} className="rounded-xl border border-line bg-surface p-6">
                <p className="text-display-sm font-bold">{s.k}</p>
                <p className="mt-2 text-[15px] text-body">{s.v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ----------------------------------------------------- Pricing */}
        <section id="pricing" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-20 sm:px-8">
          <SectionHeading center title="Free to write. Pay only for AI." sub="Notes, sync, tags and sharing are free forever. Each AI action uses one credit." />
          <div className="mt-12 grid gap-4 md:grid-cols-4">
            {[
              { name: "Starter", credits: "50", price: "Free", note: "Included with every account" },
              { name: "Small", credits: "10", price: "$1", note: "A quick top-up" },
              { name: "Medium", credits: "100", price: "$10", note: "Most popular", featured: true },
              { name: "Large", credits: "1,000", price: "$100", note: "For heavy writers" },
            ].map((p) => (
              <div
                key={p.name}
                className={p.featured ? "rounded-xl bg-marigold p-6 text-black" : "rounded-xl border border-line bg-surface p-6"}
              >
                <p className="text-[15px] font-semibold">{p.name}</p>
                <p className={p.featured ? "text-sm text-black/60" : "text-sm text-body"}>{p.note}</p>
                <p className="mt-8 text-display-sm font-bold">{p.price}</p>
                <p className={p.featured ? "mt-1 text-sm text-black/70" : "mt-1 text-sm text-body"}>{p.credits} AI credits</p>
              </div>
            ))}
          </div>
        </section>

        {/* ----------------------------------------------------- Final CTA */}
        <section className="mx-auto max-w-[1200px] px-5 py-24 text-center sm:px-8">
          <div className="flex justify-center gap-3">
            <CharacterMark variant={1} size={48} className="animate-bob" />
            <CharacterMark variant={5} size={48} className="animate-bob [animation-delay:0.4s]" />
            <CharacterMark variant={3} size={48} className="animate-bob [animation-delay:0.8s]" />
          </div>
          <h2 className="mt-8 text-display font-bold text-balance">
            Your next note starts <HighlightPill tone="marigold">here</HighlightPill>.
          </h2>
          <p className="mx-auto mt-4 max-w-md font-serif text-[19px] leading-[1.56] text-body">
            One click to your first page. One more to your first summary.
          </p>
          <div className="mt-8 flex justify-center gap-2">
            <Button asChild variant="primary" size="lg">
              <Link href="/register">
                Get Notes AI free <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
