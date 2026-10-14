import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { IconTile } from "@/components/ui/marks";

export default function PublicNoteNotFound() {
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
        <IconTile className="animate-pop">
          <Lock />
        </IconTile>
        <h1 className="mt-8 text-display-sm font-semibold text-ink">This note isn&apos;t public</h1>
        <p className="mt-4 max-w-md text-[18px] leading-[1.6] text-body">
          The author may have unpublished or deleted it. Double-check the link — or start your own notebook.
        </p>
        <Button asChild variant="primary" size="lg" className="mt-8">
          <Link href="/register">Get Notes AI free</Link>
        </Button>
      </div>
    </main>
  );
}
