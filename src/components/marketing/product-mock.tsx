import { Check, ChevronRight, FileText, Hash, Search, Sparkles, Star } from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import { LoadingDots } from "@/components/ui/loading-dots";

/** Flat, product-accurate mockup of the app — HTML/CSS only. */
export function ProductMock() {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white text-left text-black shadow-mock">
      {/* window chrome */}
      <div className="flex h-10 items-center gap-2 border-b border-black/[0.06] px-4">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <div className="mx-auto hidden items-center gap-1.5 text-caption text-black/45 sm:flex">
          Notes AI <ChevronRight className="size-3" /> Research <ChevronRight className="size-3" /> Field notes on slow software
        </div>
      </div>

      <div className="grid min-h-[440px] grid-cols-1 md:grid-cols-[210px_1fr] lg:grid-cols-[210px_1fr_280px]">
        {/* sidebar */}
        <aside className="hidden flex-col gap-0.5 border-r border-black/[0.06] bg-paper p-2 text-sm md:flex">
          <div className="mb-2 flex items-center gap-2 px-2 py-1.5 font-semibold">
            <LogoMark className="size-5" /> Krish&apos;s notes
          </div>
          <div className="flex items-center gap-2 rounded-md px-2 py-1 text-black/55">
            <Search className="size-4" /> Search
          </div>
          {["All notes", "Favorites", "Published"].map((l, i) => (
            <div key={l} className={`flex items-center gap-2 rounded-md px-2 py-1 ${i === 0 ? "bg-black/[0.06] font-medium" : "text-black/60"}`}>
              <FileText className="size-4 opacity-60" /> {l}
            </div>
          ))}
          <p className="mt-4 px-2 text-caption font-medium text-black/40">Tags</p>
          {[
            ["research", "tag-blue"],
            ["journal", "tag-yellow"],
            ["product", "tag-pink"],
          ].map(([t, c]) => (
            <div key={t} className="flex items-center gap-2 px-2 py-1 text-black/60">
              <Hash className="size-3.5" /> <span className={`rounded px-1.5 text-[13px] ${c}`}>{t}</span>
            </div>
          ))}
          <div className="mt-auto rounded-lg border border-black/[0.08] bg-white p-3">
            <p className="text-caption text-black/50">AI credits</p>
            <p className="text-[20px] font-semibold tracking-tight">48</p>
            <div className="mt-2 h-1 rounded-full bg-black/[0.06]">
              <div className="h-full w-[92%] rounded-full bg-[#0075de]" />
            </div>
          </div>
        </aside>

        {/* doc */}
        <div className="px-6 py-8 sm:px-12">
          <p className="text-[34px] leading-none">🌿</p>
          <h3 className="mt-4 text-[30px] font-bold leading-tight tracking-[-0.025em]">Field notes on slow software</h3>
          <div className="mt-4 space-y-1.5 text-sm">
            <div className="flex items-center gap-6">
              <span className="w-20 text-black/45">Tags</span>
              <span className="flex gap-1">
                <span className="tag-blue rounded px-1.5">research</span>
                <span className="tag-pink rounded px-1.5">product</span>
              </span>
            </div>
            <div className="flex items-center gap-6">
              <span className="w-20 text-black/45">Status</span>
              <span className="rounded-full bg-[#0075de] px-2 py-0.5 text-caption font-medium text-white">In progress</span>
            </div>
          </div>
          <div className="mt-5 h-px bg-black/[0.08]" />
          <p className="mt-5 text-[15px] leading-relaxed text-black/80">
            The best tools feel like paper: they wait for you. Interfaces should recede, leaving room for the thinking itself.
          </p>
          <ul className="mt-4 space-y-1.5 text-[15px]">
            {["Fewer notifications, longer focus", "Offline is a feature", "Write first, organise later"].map((t, i) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className={`grid size-4 place-items-center rounded-[3px] ${i < 2 ? "bg-[#0075de]" : "border-[1.5px] border-black/25"}`}>
                  {i < 2 && <Check className="size-3 text-white" strokeWidth={3} />}
                </span>
                <span className={i < 2 ? "text-black/40 line-through" : ""}>{t}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 inline-flex items-center gap-2 rounded-lg bg-black/[0.04] px-3 py-2 text-sm text-black/60">
            <Sparkles className="size-4 text-[#0075de]" /> Summarizing
            <LoadingDots />
          </div>
        </div>

        {/* AI panel */}
        <div className="hidden border-l border-black/[0.06] p-4 lg:block">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">AI co-writer</p>
            <Star className="size-4 fill-[#ffb110] text-[#ffb110]" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5 text-[13px]">
            {["Improve", "Summarize", "Translate", "Key points"].map((l, i) => (
              <div key={l} className="flex items-center gap-2 rounded-md border border-black/[0.08] px-2 py-1.5">
                <span className={`size-2 rounded-full ${["bg-[#ffb110]", "bg-[#f64932]", "bg-[#62aef0]", "bg-[#02093a]"][i]}`} />
                {l}
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-lg border border-black/[0.08] p-3">
            <p className="text-caption font-medium text-black/45">Summary</p>
            <p className="mt-1 text-[13px] leading-relaxed">
              Calm tools respect attention — offline-first, quiet, and built for writing before organising.
            </p>
            <div className="mt-3 flex gap-1.5">
              <span className="rounded-md bg-[#0075de] px-2 py-1 text-caption font-medium text-white">Replace</span>
              <span className="rounded-md bg-[#e6f3fe] px-2 py-1 text-caption font-medium text-[#0075de]">Insert below</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
