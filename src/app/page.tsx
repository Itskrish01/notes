import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CloudOff,
  Command,
  Globe2,
  Hash,
  Languages,
  ListChecks,
  MessageSquareText,
  PenLine,
  Radio,
  ScanText,
  Sigma,
  Smile,
  Sparkles,
  SpellCheck,
  Type,
  Wand2,
} from "lucide-react";
import { NavPill } from "@/components/marketing/nav-pill";
import { ProductMock } from "@/components/marketing/product-mock";
import { SiteFooter } from "@/components/marketing/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Squiggle } from "@/components/ui/squiggle";
import { Waveform } from "@/components/ui/waveform";

const AI_ACTIONS = [
  { icon: Wand2, title: "Improve writing", body: "Rephrase for clarity while keeping your voice and formatting." },
  { icon: SpellCheck, title: "Fix grammar", body: "Spelling, grammar and punctuation — corrected, never rewritten." },
  { icon: ScanText, title: "Summarize", body: "Collapse long notes into the few lines that matter." },
  { icon: Sparkles, title: "Expand", body: "Turn a rough bullet into a full, well-argued paragraph." },
  { icon: Languages, title: "Translate", body: "25 languages, with headings, lists and links preserved." },
  { icon: ListChecks, title: "Key points", body: "Pull the takeaways out of any note as a tidy list." },
  { icon: Type, title: "Title it", body: "A crisp, specific title generated from what you wrote." },
  { icon: Smile, title: "Read the tone", body: "Sentiment and tone analysis before you hit send." },
];

const TICKER = [
  "Summarize",
  "Translate",
  "Expand",
  "Fix grammar",
  "Key points",
  "Task lists",
  "LaTeX math",
  "Code blocks",
  "Tags",
  "Public links",
  "Offline sync",
  "⌘K search",
];

export default function HomePage() {
  return (
    <div className="min-h-dvh overflow-x-clip">
      <NavPill />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section className="mx-auto max-w-[1200px] px-5 pb-16 pt-16 sm:px-8 sm:pt-24">
          <Badge variant="forest" className="animate-rise">
            <Radio /> AI-native notes, synced in real time
          </Badge>
          <h1 className="mt-8 animate-rise font-serif text-display text-balance [animation-delay:80ms]">
            <span className="text-muted">Think out loud.</span>
            <br />
            Write it down <Squiggle>beautifully.</Squiggle>
          </h1>

          <div className="mt-12 grid animate-rise gap-8 [animation-delay:160ms] md:grid-cols-[1fr_auto] md:items-end">
            <p className="max-w-xl text-body text-ink-soft text-pretty">
              Notes AI is a calm, paper-like notebook with a co-writer built in.
              Draft freely, then summarize, translate, expand or polish in a
              single click — on every device, even offline.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild variant="primary" size="lg">
                <Link href="/register">
                  <PenLine /> Start writing — it&apos;s free
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <a href="#ai">See the co-writer</a>
              </Button>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------- Product showcase */}
        <section className="mx-auto max-w-[1280px] px-3 sm:px-5">
          <ProductMock />
        </section>

        {/* --------------------------------------------------------- Ticker */}
        <section aria-label="Capabilities" className="mt-16 overflow-hidden border-y-2 border-line py-5">
          <div className="flex w-max animate-marquee gap-10 pr-10">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span key={i} className="flex items-center gap-10 font-serif text-[34px] italic leading-none text-ink sm:text-[44px]">
                {t}
                <Waveform bare bars={3} active={false} className="text-muted" />
              </span>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------- Stats */}
        <section id="features" className="mx-auto max-w-[1200px] scroll-mt-28 px-5 py-24 sm:px-8">
          <div className="grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-end">
            <h2 className="font-serif text-heading-lg text-balance">
              A blank page,
              <br />
              <span className="text-muted">minus the blankness.</span>
            </h2>
            <p className="max-w-lg text-body text-ink-soft">
              Everything a serious notebook needs, arranged so you never have to
              think about it: rich formatting, instant search, tags, favorites,
              and sharing — with an assistant one keystroke away.
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            <div className="rounded-card border-2 border-line bg-surface p-8">
              <p className="text-[18px] font-medium">To summarize a note</p>
              <p className="mt-10 font-serif text-[64px] leading-[0.9] tracking-[-0.03em]">1 click</p>
              <p className="mt-3 text-[15px] text-muted">Or ⌘J from anywhere in the editor.</p>
            </div>
            <div className="rounded-[40px] bg-chamber p-8 text-chamber-ink">
              <p className="text-[18px] font-medium">Languages supported</p>
              <p className="mt-10 font-serif text-[64px] leading-[0.9] tracking-[-0.03em]">25</p>
              <p className="mt-3 text-[15px] opacity-60">Formatting preserved in every one.</p>
            </div>
            <div className="rounded-card border-2 border-vast bg-lavender p-8 text-vast">
              <p className="text-[18px] font-medium">Free AI credits to start</p>
              <p className="mt-10 font-serif text-[64px] leading-[0.9] tracking-[-0.03em]">50</p>
              <p className="mt-3 text-[15px] text-vast/60">No card required.</p>
            </div>
          </div>
        </section>

        {/* -------------------------------------------------- AI chamber */}
        <section id="ai" className="scroll-mt-24 px-3 sm:px-5">
          <div className="mx-auto max-w-[1280px] rounded-[40px] bg-vast px-6 py-16 text-cream sm:rounded-[80px] sm:px-14 sm:py-24">
            <div className="mx-auto max-w-[1100px]">
              <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
                <div>
                  <Badge variant="outline-cream">
                    <span className="size-2 rounded-full bg-ember" /> Your co-writer
                  </Badge>
                  <h2 className="mt-6 font-serif text-heading-lg text-balance">
                    Eight ways to finish
                    <br />
                    <span className="text-cream/50">what you started.</span>
                  </h2>
                </div>
                <p className="max-w-sm text-[18px] leading-snug text-cream/70">
                  Select a sentence or run it on the whole note. Preview every
                  result, then replace, insert or discard — you stay the author.
                </p>
              </div>

              <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {AI_ACTIONS.map(({ icon: Icon, title, body }, i) => (
                  <div
                    key={title}
                    className={
                      i === 0
                        ? "rounded-card bg-lavender p-7 text-vast"
                        : i === 5
                          ? "rounded-card bg-forest p-7 text-cream"
                          : "rounded-card border border-cream/15 bg-[#222221] p-7"
                    }
                  >
                    <Icon className="size-6" />
                    <p className="mt-10 font-serif text-[28px] leading-none">{title}</p>
                    <p className="mt-3 text-[15px] leading-snug opacity-70">{body}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-5 rounded-card border border-cream/15 p-7 sm:flex-row sm:items-center">
                <MessageSquareText className="size-6 shrink-0 text-lavender" />
                <p className="flex-1 text-[18px] leading-snug">
                  <span className="font-serif text-[26px]">Or just ask.</span>{" "}
                  <span className="text-cream/70">
                    “Turn this into a checklist”, “make it sound warmer”, “explain like I&apos;m five” — custom prompts work on any note.
                  </span>
                </p>
                <Waveform className="border-cream bg-vast text-cream" bars={7} />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------- Bento */}
        <section className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8">
          <h2 className="max-w-3xl font-serif text-heading-lg text-balance">
            Built like a notebook. <span className="text-muted">Engineered like software.</span>
          </h2>

          <div className="mt-14 grid gap-4 md:grid-cols-6">
            <div className="rounded-card border-2 border-line bg-surface p-8 md:col-span-4">
              <CloudOff className="size-7" />
              <p className="mt-8 font-serif text-[36px] leading-none">Realtime, and offline-first.</p>
              <p className="mt-3 max-w-lg text-[16px] leading-snug text-muted">
                Every keystroke autosaves to a local cache and syncs through
                Firebase the moment you&apos;re online. Open a second tab or your
                phone — it&apos;s already there.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                <Badge variant="forest"><Check /> Saved</Badge>
                <Badge variant="outline">Syncing across 3 devices</Badge>
              </div>
            </div>
            <div className="rounded-card border-2 border-vast bg-lavender p-8 text-vast md:col-span-2">
              <Command className="size-7" />
              <p className="mt-8 font-serif text-[36px] leading-none">⌘K everything.</p>
              <p className="mt-3 text-[16px] leading-snug text-vast/70">
                Jump to any note, tag or action without touching the mouse.
              </p>
            </div>
            <div className="rounded-card border-2 border-line bg-surface p-8 md:col-span-2">
              <Sigma className="size-7" />
              <p className="mt-8 font-serif text-[36px] leading-none">Math & code.</p>
              <p className="mt-3 text-[16px] leading-snug text-muted">
                KaTeX equations with <code className="rounded bg-sunken px-1">$$…$$</code> and syntax-highlighted code blocks.
              </p>
            </div>
            <div className="rounded-card border-2 border-line bg-surface p-8 md:col-span-2">
              <Hash className="size-7" />
              <p className="mt-8 font-serif text-[36px] leading-none">Tags, not folders.</p>
              <p className="mt-3 text-[16px] leading-snug text-muted">
                Favorites, archive and tags keep hundreds of notes findable.
              </p>
            </div>
            <div className="rounded-[40px] bg-chamber p-8 text-chamber-ink md:col-span-2">
              <Globe2 className="size-7" />
              <p className="mt-8 font-serif text-[36px] leading-none">Publish a note.</p>
              <p className="mt-3 text-[16px] leading-snug opacity-70">
                One toggle makes a beautiful public page readers can react to.
              </p>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------- How it works */}
        <section id="how" className="scroll-mt-28 border-y-2 border-line bg-sunken">
          <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-24 sm:px-8 md:grid-cols-[1fr_2fr]">
            <h2 className="font-serif text-heading-lg">
              Three steps.
              <br />
              <span className="text-muted">No setup.</span>
            </h2>
            <ol className="grid gap-4 sm:grid-cols-3">
              {[
                ["Sign in", "Google or email. Your notebook is created instantly with 50 AI credits."],
                ["Write", "Headings, tasks, quotes, code and math — everything autosaves."],
                ["Refine", "Press ⌘J to summarize, translate or polish. Keep what you like."],
              ].map(([title, body], i) => (
                <li key={title} className="rounded-card border-2 border-line bg-surface p-7">
                  <span className="font-serif text-[56px] leading-none text-muted">0{i + 1}</span>
                  <p className="mt-6 text-[20px] font-semibold">{title}</p>
                  <p className="mt-2 text-[15px] leading-snug text-muted">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------------------------------------------- Pricing */}
        <section id="pricing" className="mx-auto max-w-[1200px] scroll-mt-28 px-5 py-24 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="font-serif text-heading-lg">
              Free to write.
              <br />
              <span className="text-muted">Pay only for AI.</span>
            </h2>
            <p className="max-w-md text-[18px] leading-snug text-ink-soft">
              Notes, sync, tags and sharing are free forever. Each AI action uses
              one credit; top up whenever you like.
            </p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-4">
            {[
              { name: "Starter", credits: "50", price: "Free", note: "Included with every account", tone: "cream" },
              { name: "Small", credits: "10", price: "$1", note: "A quick top-up", tone: "cream" },
              { name: "Medium", credits: "100", price: "$10", note: "Most popular", tone: "lavender" },
              { name: "Large", credits: "1,000", price: "$100", note: "For heavy writers", tone: "dark" },
            ].map((p) => (
              <div
                key={p.name}
                className={
                  p.tone === "lavender"
                    ? "rounded-card border-2 border-vast bg-lavender p-7 text-vast"
                    : p.tone === "dark"
                      ? "rounded-[40px] bg-chamber p-7 text-chamber-ink"
                      : "rounded-card border-2 border-line bg-surface p-7"
                }
              >
                <p className="text-[18px] font-semibold">{p.name}</p>
                <p className="mt-1 text-sm opacity-60">{p.note}</p>
                <p className="mt-10 font-serif text-[56px] leading-none tracking-[-0.03em]">{p.price}</p>
                <p className="mt-2 text-[15px] opacity-70">{p.credits} AI credits</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------- Final CTA */}
        <section className="px-3 sm:px-5">
          <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-10 rounded-[40px] bg-vast px-8 py-16 text-cream sm:rounded-[80px] sm:px-16 sm:py-24">
            <Waveform className="border-cream bg-vast text-cream" bars={7} />
            <h2 className="font-serif text-display text-balance">
              Start <Squiggle color="#f0d7ff">writing.</Squiggle>
            </h2>
            <div className="flex w-full flex-col justify-between gap-6 md:flex-row md:items-end">
              <p className="max-w-md text-body text-cream/70">
                Your first note is one click away. Your first summary, one more.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="primary" size="lg">
                  <Link href="/register">
                    Create free account <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="outline-cream" size="lg">
                  <Link href="/login">
                    Log in <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
