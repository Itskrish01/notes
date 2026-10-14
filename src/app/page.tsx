import Link from "next/link";
import {
  ArrowRight,
  Braces,
  Check,
  Download,
  Hash,
  Keyboard,
  ListChecks,
  Moon,
  Sigma,
  Slash,
} from "lucide-react";
import { NavPill } from "@/components/marketing/nav-pill";
import { HeroStage } from "@/components/marketing/hero-stage";
import { RotatingWord } from "@/components/marketing/rotating-word";
import { AiVignette, OrganizeVignette, PublishVignette, SyncVignette } from "@/components/marketing/vignettes";
import { SiteFooter } from "@/components/marketing/footer";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/card";
import { BlueWord, StatusDot } from "@/components/ui/marks";
import { CREDIT_PACKAGES } from "@/lib/credits";
import { cn } from "@/lib/utils";

const STACK = ["Firebase", "Groq", "Next.js", "Tiptap", "KaTeX", "PayPal", "Vercel", "Tailwind"];

const FEATURES = [
  {
    id: "ai",
    eyebrow: "Refine",
    title: (
      <>
        Notes that <BlueWord>write back</BlueWord>.
      </>
    ),
    body: "Select a sentence or run it on the whole page. Improve, fix grammar, summarize, expand, translate, pull key points or name it — every result is a preview you can replace, insert or discard.",
    points: ["8 one-click actions + custom prompts", "Preview before anything changes", "⌘J opens the co-writer anywhere"],
    visual: <AiVignette />,
  },
  {
    id: "features",
    eyebrow: "Organize",
    title: (
      <>
        Tags, not <BlueWord>folders</BlueWord>.
      </>
    ),
    body: "Colour-coded tags, favorites, an archive and a ⌘K palette keep hundreds of notes one keystroke away.",
    points: ["Filter by tag, favorite or archive", "Search titles and content instantly", "Grid or list, sorted your way"],
    visual: <OrganizeVignette />,
  },
  {
    id: "sync",
    eyebrow: "Sync",
    title: (
      <>
        Offline-first. <BlueWord>Everywhere</BlueWord> at once.
      </>
    ),
    body: "Every keystroke saves to your device first, then syncs through Firebase. Open a second tab or your phone — it's already there.",
    points: ["Works on a plane", "Multi-tab safe", "Realtime across devices"],
    visual: <SyncVignette />,
  },
  {
    id: "publish",
    eyebrow: "Publish",
    title: (
      <>
        One link. <BlueWord>Your</BlueWord> byline.
      </>
    ),
    body: "Turn any note into a clean public page with its own share image. Readers can react without signing up; unpublish whenever you like.",
    points: ["Beautiful public pages", "Auto-generated share images", "Reactions without accounts"],
    visual: <PublishVignette />,
  },
];

const EXTRAS = [
  { icon: Slash, title: "Slash commands", body: "Type / for headings, lists, quotes, code and math." },
  { icon: Sigma, title: "LaTeX math", body: "Inline and block KaTeX that renders as you type." },
  { icon: Braces, title: "Code blocks", body: "Syntax highlighting for every language you use." },
  { icon: ListChecks, title: "Checklists", body: "Tasks you can tick off, right inside the note." },
  { icon: Moon, title: "Light & dark", body: "A calm canvas by day, deep navy by night." },
  { icon: Download, title: "Export anytime", body: "Markdown or JSON — your notes are yours." },
];

const STATS = [
  { k: "8", u: "AI actions", v: "plus free-form prompts on any selection" },
  { k: "25", u: "languages", v: "translated with formatting preserved" },
  { k: "50", u: "free credits", v: "on every new account, no card" },
  { k: "0", u: "setup", v: "works offline from the first keystroke" },
];

function SectionHeading({ eyebrow, title, sub }: { eyebrow?: string; title: React.ReactNode; sub?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      {eyebrow && (
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[13px] font-medium text-ink shadow-sm">
          <StatusDot tone="royal" /> {eyebrow}
        </p>
      )}
      <h2 className="mt-5 text-display-sm font-semibold text-balance text-ink">{title}</h2>
      {sub && <p className="mx-auto mt-4 max-w-xl text-[18px] leading-[1.6] text-body text-pretty">{sub}</p>}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas">
      <NavPill />

      <main>
        {/* ------------------------------------------------------------ Hero */}
        <section id="product" className="relative scroll-mt-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-20 h-[760px] bg-[radial-gradient(70%_60%_at_50%_0%,var(--wash),transparent)]"
          />
          <div className="relative mx-auto max-w-[1200px] px-5 pt-12 text-center sm:px-8 sm:pt-20">
            <Link
              href="#ai"
              className="group inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-surface/80 py-1 pl-1 pr-3 text-[13px] font-medium text-ink shadow-sm backdrop-blur transition-colors hover:border-primary/40"
            >
              <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-white">New</span>
              AI co-writer, now powered by Groq
              <ArrowRight className="size-3.5 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
            </Link>

            <h1 className="mx-auto mt-7 max-w-[1000px] animate-rise text-display-lg font-semibold text-balance text-ink [animation-delay:60ms]">
              Notes that
              <br />
              <RotatingWord
                words={["write back.", "summarize.", "translate.", "fix grammar."]}
              />
            </h1>

            <p className="mx-auto mt-6 max-w-[560px] animate-rise text-[18px] leading-[1.6] text-body text-pretty [animation-delay:120ms] sm:text-[19px]">
              A calm, fast notebook with an AI co-writer built in. Draft freely, then polish, translate or summarize
              in one click — synced everywhere, even offline.
            </p>

            <div className="mt-8 flex animate-rise flex-wrap justify-center gap-2.5 [animation-delay:180ms]">
              <Button asChild variant="primary" size="lg">
                <Link href="/register">
                  Start writing — it&apos;s free <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="frosted" size="lg" className="border-line shadow-sm">
                <a href="#ai">See the co-writer</a>
              </Button>
            </div>

            <ul className="mt-6 flex animate-rise flex-wrap justify-center gap-x-5 gap-y-2 text-[13.5px] text-body [animation-delay:220ms]">
              {["Free forever", "50 AI credits included", "Works offline"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <span className="grid size-4 place-items-center rounded-full bg-mint/15 text-[#0f9d24]">
                    <Check className="size-2.5" strokeWidth={3.5} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Product stage over the blue band */}
          <div className="relative mt-14 sm:mt-16">
            <div
              aria-hidden
              className="absolute inset-x-2 bottom-0 top-[30%] rounded-[32px] bg-[linear-gradient(180deg,#145aff_0%,#6d97ff_100%)] sm:inset-x-4 sm:rounded-[48px] dark:bg-[linear-gradient(180deg,#1d4fd8_0%,#0b1235_100%)]"
            />
            <div className="relative animate-rise px-5 [animation-delay:260ms] sm:px-10">
              <HeroStage />
            </div>

            <div className="relative mx-auto max-w-[960px] px-8 pb-14 pt-14 sm:pb-16">
              <p className="text-center text-[13px] font-medium text-white/75">Built on infrastructure you already trust</p>
              <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
                {STACK.map((name) => (
                  <li
                    key={name}
                    className="text-center text-[19px] font-semibold tracking-[-0.03em] text-white/85 sm:text-[21px]"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- Features */}
        <section className="mx-auto max-w-[1240px] px-4 pb-10 pt-24 sm:px-8 sm:pt-32">
          <SectionHeading
            eyebrow="Everything in one notebook"
            title={
              <>
                Write. Refine. Organize. <BlueWord>Publish.</BlueWord>
              </>
            }
            sub="The four things you do with a note — each one a little faster than you're used to."
          />

          <div className="mt-14 space-y-5 sm:mt-16 sm:space-y-6">
            {FEATURES.map((f, i) => (
              <Panel key={f.id} id={f.id} className="scroll-mt-24">
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                  <div className={cn(i % 2 === 1 && "lg:order-2")}>
                    <p className="flex items-center gap-2 text-sm font-medium text-primary">
                      <span className="font-mono text-[12px] text-muted">0{i + 1}</span> {f.eyebrow}
                    </p>
                    <h3 className="mt-3 text-heading font-semibold text-balance text-ink">{f.title}</h3>
                    <p className="mt-4 max-w-md text-[16px] leading-[1.65] text-body">{f.body}</p>
                    <ul className="mt-6 space-y-2.5">
                      {f.points.map((p) => (
                        <li key={p} className="flex items-center gap-2.5 text-[15px] text-text">
                          <span className="grid size-5 place-items-center rounded-full bg-primary-tint text-primary">
                            <Check className="size-3" strokeWidth={3} />
                          </span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={cn(i % 2 === 1 && "lg:order-1")}>{f.visual}</div>
                </div>
              </Panel>
            ))}
          </div>
        </section>

        {/* ----------------------------------------------------- Stats */}
        <section className="mx-auto max-w-[1240px] px-4 py-16 sm:px-8">
          <div className="grid overflow-hidden rounded-[28px] border border-line bg-surface shadow-sm sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div
                key={s.u}
                className={cn(
                  "p-7 sm:p-8",
                  i > 0 && "border-t border-line sm:border-t-0",
                  i % 2 === 1 && "sm:border-l",
                  i >= 2 && "sm:border-t lg:border-t-0",
                  i === 2 && "lg:border-l"
                )}
              >
                <p className="flex items-baseline gap-2">
                  <span className="text-[44px] font-semibold tabular-nums leading-none tracking-[-0.04em] text-ink">{s.k}</span>
                  <span className="text-[15px] font-medium text-primary">{s.u}</span>
                </p>
                <p className="mt-3 text-[14px] text-body">{s.v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ----------------------------------------------------- Extras */}
        <section className="mx-auto max-w-[1240px] px-4 py-16 sm:px-8">
          <SectionHeading eyebrow="The details" title="Small things, done properly." />
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EXTRAS.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="group rounded-3xl border border-line bg-surface p-6 shadow-sm transition-shadow duration-300 hover:shadow-glow"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-primary-tint text-primary">
                  <Icon className="size-[18px]" />
                </span>
                <p className="mt-5 text-[17px] font-semibold tracking-[-0.02em] text-ink">{title}</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-body">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-muted">
            <span className="flex items-center gap-1.5">
              <Keyboard className="size-3.5" /> Keyboard-first
            </span>
            <span className="flex items-center gap-1.5">
              <Hash className="size-3.5" /> Unlimited notes & tags
            </span>
          </p>
        </section>

        {/* ----------------------------------------------------- Pricing */}
        <section id="pricing" className="mx-auto max-w-[1240px] scroll-mt-20 px-4 py-20 sm:px-8">
          <SectionHeading
            eyebrow="Pricing"
            title={
              <>
                Free to write. <BlueWord>Pay only for AI.</BlueWord>
              </>
            }
            sub="Notes, sync, tags and sharing are free forever. Each AI action uses one credit, and credits never expire."
          />
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Starter", credits: 50, price: "Free", note: "Included with every account" },
              ...(["SMALL", "MEDIUM", "LARGE"] as const).map((k) => ({
                name: CREDIT_PACKAGES[k].label,
                credits: CREDIT_PACKAGES[k].credits,
                price: `$${CREDIT_PACKAGES[k].amount}`,
                note: k === "SMALL" ? "A quick top-up" : k === "MEDIUM" ? "Most popular" : "For heavy writers",
                featured: k === "MEDIUM",
              })),
            ].map((p) => (
              <div
                key={p.name}
                className={cn(
                  "relative flex flex-col rounded-3xl border bg-surface p-6",
                  "featured" in p && p.featured ? "border-primary shadow-glow" : "border-line shadow-sm"
                )}
              >
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-semibold text-ink">{p.name}</p>
                  {"featured" in p && p.featured && (
                    <span className="rounded-full bg-primary-tint px-2 py-0.5 text-caption font-medium text-primary">Popular</span>
                  )}
                </div>
                <p className="text-sm text-muted">{p.note}</p>
                <p className="mt-8 text-[40px] font-semibold tabular-nums leading-none tracking-[-0.04em] text-ink">{p.price}</p>
                <p className="mt-2 text-sm text-body">
                  <span className="font-medium tabular-nums text-ink">{p.credits.toLocaleString()}</span> AI credits
                </p>
                <Button
                  asChild
                  variant={"featured" in p && p.featured ? "primary" : "outline"}
                  className="mt-6 w-full"
                >
                  <Link href={p.price === "Free" ? "/register" : "/dashboard/billing"}>
                    {p.price === "Free" ? "Start free" : "Buy credits"}
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* ----------------------------------------------------- Final CTA */}
        <section className="px-2 pb-2 sm:px-4 sm:pb-4">
          <div className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#145aff_0%,#6d97ff_100%)] px-6 py-20 text-center text-white sm:rounded-[48px] sm:py-28 dark:bg-[linear-gradient(180deg,#1d4fd8_0%,#0b1235_100%)]">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/30 px-3 py-1 text-[13px] font-medium">
              <span className="size-1.5 rounded-full bg-mint" /> Free forever · No card
            </p>
            <h2 className="mx-auto mt-6 max-w-3xl text-display font-semibold text-balance">Your next note starts here.</h2>
            <p className="mx-auto mt-4 max-w-md text-[18px] leading-[1.6] text-white/80">
              One click to your first page. One more to your first summary.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-2.5">
              <Button asChild variant="white" size="lg" className="shadow-[0_12px_32px_-12px_rgba(2,5,32,0.5)]">
                <Link href="/register">
                  Get started free <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline-white" size="lg">
                <Link href="/login">Log in</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
