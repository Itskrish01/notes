import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { CharacterMark } from "@/components/ui/marks";

export default function PublicNoteNotFound() {
  return (
    <main className="flex min-h-dvh flex-col">
      <header className="flex h-16 items-center px-5 sm:px-8">
        <Logo />
      </header>
      <div className="flex flex-1 flex-col items-center justify-center px-5 pb-24 text-center">
        <CharacterMark variant={3} size={60} className="animate-bob" />
        <h1 className="mt-8 text-display-sm font-bold">This note isn&apos;t public</h1>
        <p className="mt-4 max-w-md font-serif text-[19px] leading-[1.56] text-body">
          The author may have unpublished or deleted it. Double-check the link — or start your own notebook.
        </p>
        <Button asChild variant="primary" size="lg" className="mt-8">
          <Link href="/register">Get Notes AI free</Link>
        </Button>
      </div>
    </main>
  );
}
