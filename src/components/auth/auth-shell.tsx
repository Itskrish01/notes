import { Logo } from "@/components/ui/logo";
import { Doodle } from "@/components/ui/marks";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <header className="flex h-16 items-center px-5 sm:px-8">
        <Logo />
      </header>
      <Doodle kind="sparkle" className="absolute left-[12%] top-[22%] hidden size-8 animate-bob text-marigold lg:block" />
      <Doodle kind="squiggle" className="absolute bottom-[18%] left-[16%] hidden size-12 text-coral lg:block" />
      <Doodle kind="flower" className="absolute right-[14%] top-[30%] hidden size-9 animate-bob text-sky [animation-delay:1s] lg:block" />
      <Doodle kind="arrow" className="absolute bottom-[24%] right-[15%] hidden size-12 text-signal lg:block" />
      <main className="flex flex-1 items-start justify-center px-5 pb-16 pt-6 sm:pt-12">
        <div className="w-full max-w-[380px]">{children}</div>
      </main>
      <p className="pb-6 text-center text-caption text-ink/40">Protected by Firebase Authentication</p>
    </div>
  );
}
