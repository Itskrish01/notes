import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getPublicNote } from "@/lib/public-note";
import { NoteBody } from "@/components/public/math-renderer";
import { Reactions } from "@/components/public/reactions";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Waveform } from "@/components/ui/waveform";
import { readingTime } from "@/lib/text";
import { formatDate, getInitials } from "@/lib/utils";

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
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5 sm:pt-5">
        <nav className="mx-auto flex h-16 max-w-[1200px] items-center justify-between rounded-full border-2 border-line bg-surface pl-6 pr-2">
          <Logo />
          <Button asChild variant="primary" className="rounded-full">
            <Link href="/register">
              Write your own <ArrowUpRight />
            </Link>
          </Button>
        </nav>
      </header>

      <main className="mx-auto max-w-[760px] px-5 pb-16 pt-16 sm:px-8 sm:pt-24">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted">
          {formatDate(note.updatedAt)} · {readingTime(note.wordCount)}
        </p>
        <h1 className="mt-5 font-serif text-[48px] leading-[0.95] tracking-[-0.03em] text-balance sm:text-[72px]">
          {note.title}
        </h1>
        <div className="mt-8 flex items-center gap-3 border-b-2 border-stone pb-8">
          <span className="grid size-11 place-items-center rounded-full bg-lavender text-sm font-semibold text-vast">
            {getInitials(note.authorName)}
          </span>
          <div>
            <p className="font-medium">{note.authorName}</p>
            <p className="text-sm text-muted">{note.wordCount.toLocaleString()} words</p>
          </div>
        </div>

        <NoteBody html={note.html} className="note-prose mt-10" />

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t-2 border-stone pt-8">
          <p className="font-serif text-[26px] leading-none">Was this useful?</p>
          <Reactions noteId={note.id} initial={{ like: note.likes, dislike: note.dislikes }} />
        </div>
      </main>

      <section className="px-3 pb-6 sm:px-5">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8 rounded-[40px] bg-vast px-8 py-14 text-cream sm:rounded-[64px] sm:px-14 md:flex-row md:items-end md:justify-between">
          <div>
            <Waveform className="border-cream bg-vast text-cream" bars={5} />
            <p className="mt-8 font-serif text-[44px] leading-[0.95] tracking-[-0.03em] sm:text-[64px]">
              Written with Notes AI.
            </p>
            <p className="mt-4 max-w-md text-[17px] text-cream/60">
              A calm notebook with an AI co-writer. Free to start, synced everywhere.
            </p>
          </div>
          <Button asChild variant="primary" size="lg">
            <Link href="/register">Start writing — free</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
