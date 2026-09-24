import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { Squiggle } from "@/components/ui/squiggle";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1200px] flex-col px-5 py-6 sm:px-8">
      <Logo />
      <div className="flex flex-1 flex-col justify-center py-20">
        <p className="mb-6 font-sans text-sm font-medium uppercase tracking-[0.14em] text-muted">
          Error 404
        </p>
        <h1 className="font-serif text-display">
          <span className="text-muted">This page</span>
          <br />
          went <Squiggle>missing.</Squiggle>
        </h1>
        <p className="mt-8 max-w-md text-body text-ink-soft">
          The note or page you&apos;re looking for doesn&apos;t exist, was made private, or
          has been deleted.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild variant="primary" size="lg">
            <Link href="/dashboard">Open my notes</Link>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <Link href="/">Back home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
