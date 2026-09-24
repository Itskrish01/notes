import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { CharacterMark, Doodle, HighlightPill } from "@/components/ui/marks";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col">
      <header className="flex h-16 items-center px-5 sm:px-8">
        <Logo />
      </header>
      <div className="flex flex-1 flex-col items-center justify-center px-5 pb-24 text-center">
        <div className="relative">
          <CharacterMark variant={6} size={64} className="animate-bob" />
          <Doodle kind="sparkle" className="absolute -right-6 -top-3 size-6 text-marigold" />
        </div>
        <h1 className="mt-8 text-display font-bold text-balance">
          This page went <HighlightPill>missing</HighlightPill>.
        </h1>
        <p className="mt-4 max-w-md font-serif text-[19px] leading-[1.56] text-body">
          The note or page you&apos;re looking for doesn&apos;t exist, was made private, or has been deleted.
        </p>
        <div className="mt-8 flex gap-2">
          <Button asChild variant="primary" size="lg">
            <Link href="/dashboard">Open my notes</Link>
          </Button>
          <Button asChild variant="tint" size="lg">
            <Link href="/">Back home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
