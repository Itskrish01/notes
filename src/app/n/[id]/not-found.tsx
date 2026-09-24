import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function PublicNoteNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1200px] flex-col px-5 py-6 sm:px-8">
      <Logo />
      <div className="flex flex-1 flex-col justify-center py-20">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted">Private or removed</p>
        <h1 className="mt-4 font-serif text-heading-lg">
          This note isn&apos;t public.
          <br />
          <span className="text-muted">Maybe it never was.</span>
        </h1>
        <p className="mt-6 max-w-md text-body text-ink-soft">
          The author may have unpublished or deleted it. Double-check the link, or write your own.
        </p>
        <Button asChild variant="primary" size="lg" className="mt-10 w-fit">
          <Link href="/register">Start your own notebook</Link>
        </Button>
      </div>
    </main>
  );
}
