import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { BlueWord, IconTile } from "@/components/ui/marks";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--wash),transparent)]"
      />
      <header className="relative flex h-16 items-center px-5 sm:px-8">
        <Logo />
      </header>
      <div className="relative flex flex-1 flex-col items-center justify-center px-5 pb-24 text-center">
        <p className="font-mono text-sm font-medium text-primary">404</p>
        <IconTile className="mt-4 animate-pop">
          <FileQuestion />
        </IconTile>
        <h1 className="mt-8 text-display font-semibold text-balance text-ink">
          This page went <BlueWord>missing</BlueWord>.
        </h1>
        <p className="mt-4 max-w-md text-[18px] leading-[1.6] text-body">
          The note or page you&apos;re looking for doesn&apos;t exist, was made private, or has been deleted.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          <Button asChild variant="primary" size="lg">
            <Link href="/dashboard">Open my notes</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">Back home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
