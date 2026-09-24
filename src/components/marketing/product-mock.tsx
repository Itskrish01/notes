import { Check, Sparkles, Star, Hash, Languages, ListChecks, Wand2 } from "lucide-react";
import { Waveform } from "@/components/ui/waveform";
import { LogoMark } from "@/components/ui/logo";

/** Flat illustration of the app — pure HTML/CSS, no screenshots. */
export function ProductMock() {
  return (
    <div className="relative overflow-hidden rounded-[40px] bg-vast p-3 text-cream sm:rounded-[64px] sm:p-6 lg:p-8">
      <div className="grid gap-3 lg:grid-cols-[220px_1fr_300px] lg:gap-4">
        {/* Sidebar */}
        <aside className="hidden flex-col gap-1 rounded-[28px] bg-[#232322] p-4 lg:flex">
          <div className="mb-4 flex items-center gap-2 px-2 text-[15px] font-semibold">
            <LogoMark className="size-5" /> Notes ai
          </div>
          {["All notes", "Favorites", "Archive"].map((l, i) => (
            <div
              key={l}
              className={`rounded-full px-3 py-2 text-sm ${i === 0 ? "bg-lavender font-medium text-vast" : "text-cream/70"}`}
            >
              {l}
            </div>
          ))}
          <p className="mt-5 px-3 text-[11px] uppercase tracking-[0.14em] text-cream/40">Tags</p>
          {["research", "journal", "product"].map((t) => (
            <div key={t} className="flex items-center gap-2 px-3 py-1.5 text-sm text-cream/70">
              <Hash className="size-3.5" /> {t}
            </div>
          ))}
          <div className="mt-auto rounded-[20px] bg-forest p-3">
            <p className="text-[11px] uppercase tracking-[0.14em] text-cream/60">Credits</p>
            <p className="font-serif text-3xl">48</p>
          </div>
        </aside>

        {/* Note */}
        <div className="rounded-[28px] bg-cream p-6 text-vast sm:p-8">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="rounded-[8px] bg-vast px-2.5 py-1 text-xs font-medium text-cream">research</span>
            <span className="rounded-full bg-forest px-3 py-1 text-xs font-medium text-cream">
              <Check className="mr-1 inline size-3" />
              Grammar corrected
            </span>
            <Star className="ml-auto size-5 fill-ember text-ember" />
          </div>
          <h3 className="font-serif text-[34px] leading-[0.95] tracking-[-0.02em] sm:text-[44px]">
            Field notes on
            <br /> slow software
          </h3>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-vast/80">
            The best tools feel like paper: they wait for you. Interfaces should
            recede, leaving room for the thinking itself…
          </p>
          <ul className="mt-4 space-y-2 text-[15px]">
            {["Fewer notifications, longer focus", "Offline is a feature", "Write first, organise later"].map((t, i) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className={`grid size-[18px] place-items-center rounded-[6px] border-2 ${i < 2 ? "border-forest bg-forest" : "border-vast"}`}>
                  {i < 2 && <Check className="size-3 text-cream" strokeWidth={3} />}
                </span>
                <span className={i < 2 ? "text-vast/50 line-through" : ""}>{t}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center gap-3">
            <Waveform className="border-vast bg-cream text-vast" bars={7} />
            <span className="text-sm text-vast/60">Summarizing…</span>
          </div>
        </div>

        {/* AI panel */}
        <div className="hidden flex-col gap-3 rounded-[28px] bg-[#232322] p-5 sm:flex">
          <div className="flex items-center justify-between">
            <p className="font-serif text-2xl">AI co-writer</p>
            <span className="size-2.5 rounded-full bg-ember" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { i: Wand2, l: "Improve" },
              { i: Sparkles, l: "Summarize" },
              { i: Languages, l: "Translate" },
              { i: ListChecks, l: "Key points" },
            ].map(({ i: Icon, l }) => (
              <div key={l} className="flex items-center gap-2 rounded-[14px] border border-cream/20 px-3 py-2.5 text-sm">
                <Icon className="size-4 text-lavender" /> {l}
              </div>
            ))}
          </div>
          <div className="mt-1 rounded-[20px] bg-lavender p-4 text-vast">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-vast/60">Summary</p>
            <p className="mt-1.5 text-sm leading-snug">
              Calm tools respect attention: offline-first, quiet, and built for
              writing before organising.
            </p>
            <div className="mt-3 flex gap-2">
              <span className="rounded-[10px] border-2 border-vast bg-cream px-2.5 py-1 text-xs font-medium">Replace</span>
              <span className="rounded-[10px] px-2.5 py-1 text-xs font-medium">Insert below</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
