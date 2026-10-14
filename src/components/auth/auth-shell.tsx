import Link from "next/link";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { MiniAvatar, StatusDot } from "@/components/ui/marks";

const PERKS = ["50 free AI credits", "Offline-first sync", "Publish with one link"];

/** Split auth layout: the form on canvas, a blue product panel on large screens. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-canvas lg:grid-cols-[1fr_minmax(0,1.05fr)]">
      <div className="relative flex flex-col">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(70%_60%_at_50%_0%,var(--wash),transparent)]"
        />
        <header className="relative flex h-16 items-center justify-between px-5 sm:px-8">
          <Logo />
          <Link href="/" className="flex items-center gap-1 text-sm text-muted transition-colors hover:text-primary">
            <ArrowLeft className="size-4" /> Home
          </Link>
        </header>
        <main className="relative flex flex-1 items-start justify-center px-5 pb-16 pt-8 sm:pt-16">
          <div className="w-full max-w-[380px]">{children}</div>
        </main>
        <p className="relative pb-6 text-center text-caption text-muted">Protected by Firebase Authentication</p>
      </div>

      <aside className="hidden p-3 lg:block">
        <div className="sticky top-3 flex h-[calc(100dvh-24px)] flex-col justify-between overflow-hidden rounded-[40px] bg-[linear-gradient(180deg,#145aff_0%,#6d97ff_100%)] p-12 text-white dark:bg-[linear-gradient(180deg,#1d4fd8_0%,#0b1235_100%)]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/30 px-3 py-1 text-[13px] font-medium">
              <span className="size-1.5 rounded-full bg-mint" /> Free forever
            </p>
            <h2 className="mt-6 max-w-md text-display-sm font-semibold text-balance">Notes that write back.</h2>
            <ul className="mt-6 space-y-2.5">
              {PERKS.map((p) => (
                <li key={p} className="flex items-center gap-2.5 text-[15px] text-white/85">
                  <span className="grid size-5 place-items-center rounded-full bg-white/15">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="rounded-3xl border border-white/40 bg-white/20 p-2 backdrop-blur-xl">
              <div className="rounded-[20px] bg-surface p-5 text-text shadow-float">
                <div className="flex items-center gap-2 text-[12px] text-muted">
                  <StatusDot tone="orange" /> Drafting
                  <span className="ml-auto rounded-full bg-fog px-2 py-0.5 font-mono text-[10.5px]">12m</span>
                </div>
                <p className="mt-2 text-[18px] font-semibold tracking-[-0.03em] text-ink">Q4 product memo</p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-body">
                  We ship the offline editor first, then layer AI actions on top so drafting never waits on the network.
                </p>
                <div className="mt-4 rounded-2xl border border-primary/30 bg-primary-tint/60 p-3">
                  <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-primary">
                    <Sparkles className="size-3.5" /> Summary
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink">Offline editor ships first; AI follows on top.</p>
                </div>
                <div className="mt-4 flex items-center gap-1.5">
                  <MiniAvatar initials="KS" tone="royal" />
                  <MiniAvatar initials="AM" tone="red" className="-ml-2.5 ring-2 ring-surface" />
                  <span className="ml-1 text-[12px] text-muted">Synced to 3 devices</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
