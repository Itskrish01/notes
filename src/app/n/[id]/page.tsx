import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, User } from "lucide-react";
import { getPublicNote } from "@/lib/public-note";
import { NoteBody } from "@/components/public/math-renderer";
import { Reactions } from "@/components/public/reactions";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { StatusDot } from "@/components/ui/marks";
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
    <div className="relative isolate min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/80 backdrop-blur-xl">
        <nav className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <Logo className="text-[15px]" />
          <Button asChild variant="primary" size="sm">
            <Link href="/register">Get Notes AI free</Link>
          </Button>
        </nav>
      </header>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,var(--wash),transparent)]"
      />
      <main className="mx-auto max-w-[720px] px-6 pb-16 pt-14 sm:px-10 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[13px] font-medium text-ink shadow-sm">
          <StatusDot tone="green" /> Published note
        </p>
        <h1 className="mt-5 text-[36px] font-semibold leading-[1.1] tracking-[-0.035em] text-balance text-ink sm:text-[48px]">
          {note.title}
        </h1>
        <div className="mt-6 flex flex-wrap gap-2 text-sm">
          {[
            { icon: User, label: "Author", value: note.authorName },
            { icon: CalendarDays, label: "Published", value: formatDate(note.updatedAt) },
            { icon: Clock, label: "Reading time", value: `${readingTime(note.wordCount)} · ${note.wordCount.toLocaleString()} words` },
          ].map(({ icon: Icon, label, value }) => (
            <span
              key={label}
              title={label}
              className="inline-flex items-center gap-1.5 rounded-full bg-fog px-3 py-1.5 text-[13px] text-body"
            >
              <Icon className="size-3.5 text-muted" /> {value}
            </span>
          ))}
        </div>

        <div className="mt-8 border-t border-line pt-8">
          <NoteBody html={note.html} className="note-prose" />
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-[15px] font-medium text-text">Was this useful?</p>
          <Reactions noteId={note.id} initial={{ like: note.likes, dislike: note.dislikes }} />
        </div>
      </main>

      <section className="px-4 pb-8 sm:px-6">
        <div className="relative mx-auto flex max-w-[1080px] flex-col gap-6 overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#145aff_0%,#6d97ff_100%)] p-8 text-white sm:rounded-[40px] sm:p-12 md:flex-row md:items-center md:justify-between dark:bg-[linear-gradient(180deg,#1d4fd8_0%,#0b1235_100%)]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/30 px-3 py-1 text-[13px] font-medium">
              <span className="size-1.5 rounded-full bg-mint" /> Free forever
            </p>
            <p className="mt-5 text-display-sm font-semibold">Written with Notes AI.</p>
            <p className="mt-3 max-w-md text-[18px] leading-[1.56] text-white/80">
              A calm, fast notebook with an AI co-writer. Free to start, synced everywhere.
            </p>
          </div>
          <Button asChild variant="white" size="lg">
            <Link href="/register">Start writing — free</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
