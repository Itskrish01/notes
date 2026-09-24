import { Logo } from "@/components/ui/logo";
import { Waveform } from "@/components/ui/waveform";
import { Check } from "lucide-react";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <Logo />
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-14">
          {children}
        </div>
        <p className="text-sm text-muted">Protected by Firebase Authentication.</p>
      </div>

      <aside className="hidden p-4 lg:block">
        <div className="sticky top-4 flex h-[calc(100dvh-32px)] flex-col justify-between overflow-hidden rounded-[64px] bg-vast p-14 text-cream">
          <Waveform className="self-start border-cream bg-vast text-cream" bars={7} />
          <div>
            <p className="font-serif text-[64px] leading-[0.92] tracking-[-0.03em]">
              “The palest ink
              <br />
              is better than the
              <br />
              <span className="text-lavender">best memory.”</span>
            </p>
            <p className="mt-6 text-[15px] text-cream/50">— Chinese proverb</p>
          </div>
          <div className="grid gap-3">
            {[
              "Autosaves as you type — even offline",
              "50 free AI credits on sign-up",
              "Share any note with a public link",
            ].map((t) => (
              <div key={t} className="flex items-center gap-3 text-[16px] text-cream/80">
                <span className="grid size-6 place-items-center rounded-full bg-forest">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                {t}
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
