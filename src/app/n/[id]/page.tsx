import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, User } from "lucide-react";
import { getPublicNote } from "@/lib/public-note";
import { NoteBody } from "@/components/public/math-renderer";
import { Reactions } from "@/components/public/reactions";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { CharacterMark } from "@/components/ui/marks";
import { readingTime } from "@/lib/text";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const note = await getPublicNote(id);
  if (!note) return { title: "Note not found", robots: { index: false } };
  return {
    title: note.title,
    description: note.excerpt,
    authors: [{ name: note.authorName }],
    openGraph: { type: "article", title: note.title, description: note.excerpt },
    twitter: { card: "summary_large_image", title: note.title, description: note.excerpt },
  };
}

export default async function PublicNotePage({ params }: Props) {
  const { id } = await params;
  const note = await getPublicNote(id);
  if (!note) notFound();

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <nav className="mx-auto flex h-12 max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <Logo className="text-[15px]" />
          <Button asChild variant="primary" size="sm">
            <Link href="/register">Get Notes AI free</Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto max-w-[720px] px-6 pb-16 pt-16 sm:px-10 sm:pt-24">
        <h1 className="text-[36px] font-bold leading-[1.15] tracking-[-0.025em] text-balance sm:text-[44px]">
          {note.title}
        </h1>
        <div className="mt-6 space-y-0.5 text-sm">
          {[
            { icon: User, label: "Author", value: note.authorName },
            { icon: CalendarDays, label: "Published", value: formatDate(note.updatedAt) },
            { icon: Clock, label: "Reading time", value: `${readingTime(note.wordCount)} · ${note.wordCount.toLocaleString()} words` },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex min-h-8 items-center">
              <span className="flex w-36 shrink-0 items-center gap-1.5 text-ink/50">
                <Icon className="size-4" /> {label}
              </span>
              <span className="text-ink/80">{value}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-line pt-8">
          <NoteBody html={note.html} className="note-prose" />
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-[15px] font-medium text-ink/70">Was this useful?</p>
          <Reactions noteId={note.id} initial={{ like: note.likes, dislike: note.dislikes }} />
        </div>
      </main>

      <section className="px-4 pb-8 sm:px-6">
        <div className="relative mx-auto flex max-w-[1080px] flex-col gap-6 overflow-hidden rounded-xl bg-midnight p-8 text-white sm:p-12 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex gap-2">
              <CharacterMark variant={0} size={40} />
              <CharacterMark variant={3} size={40} />
              <CharacterMark variant={5} size={40} />
            </div>
            <p className="mt-6 text-display-sm font-bold">Written with Notes AI.</p>
            <p className="mt-3 max-w-md font-serif text-[18px] leading-[1.56] text-white/70">
              A warm, fast notebook with an AI co-writer. Free to start, synced everywhere.
            </p>
          </div>
          <Button asChild variant="white" size="lg">
            <Link href="/register">Start writing — free</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
