import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { NoteActionButtons } from "@/components/note/note-action-buttons";
import { formatDate } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import HighlightedContent from "@/components/common/highlighted-content";

interface ServerNoteViewProps {
  noteId: string;
}

interface Tag {
  id: string;
  name: string;
}

export async function ServerNoteView({ noteId }: ServerNoteViewProps) {
  const note = await prisma.note.findUnique({
    where: {
      id: noteId,
    },
    include: {
      tags: true,
    },
  });

  if (!note) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold mb-3">Note not found</h2>
          <p className="text-muted-foreground mb-6">
            The note you are looking for does not exist or has been deleted.
          </p>
          <Link href="/dashboard">
            <Button className="shadow-sm hover:shadow transition-all duration-200">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header with navigation and actions */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/dashboard" className="md:block hidden">
          <Button variant="ghost" className="group transition-colors">
            <ArrowLeft className="h-4 w-4 group-hover:text-primary transition-colors" />
            <span>Back</span>
          </Button>
        </Link>

        <NoteActionButtons note={note} />
      </div>

      {/* Content container */}
      <div className="space-y-6">
        {/* Title with subtle underline */}
        <div className="relative">
          <h1 className="text-3xl font-bold tracking-tight break-words pb-2">
            {note.title}
          </h1>
          <div className="absolute bottom-0 left-0 w-24 h-0.5 bg-gradient-to-r from-primary/30 to-transparent"></div>
        </div>

        {/* Metadata with improved layout */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <div className="h-1.5 w-1.5 rounded-full bg-primary/40"></div>
            <span>Created {formatDate(note.createdAt)}</span>
          </div>
          {note.updatedAt && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-primary/40"></div>
              <span>Updated {formatDate(note.updatedAt)}</span>
            </div>
          )}
        </div>

        {/* Tags with improved styling */}
        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {note.tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                className="bg-primary/5 hover:bg-primary/10 transition-colors border-primary/20 font-medium"
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Enhanced content styling */}
        <div
          className="prose dark:prose-invert max-w-none prose-sm sm:prose-base overflow-x-auto
          prose-headings:font-bold 
          prose-headings:tracking-tight
          prose-headings:text-foreground
          prose-p:text-muted-foreground
          prose-p:leading-relaxed
          prose-a:text-primary
          prose-a:no-underline
          prose-a:font-medium
          hover:prose-a:underline
          prose-img:rounded-md
          prose-img:shadow-sm
          prose-code:text-primary/80
          prose-pre:bg-muted
          prose-pre:border
          prose-pre:border-border
          prose-pre:rounded-md
          prose-blockquote:border-l-primary/30
          prose-blockquote:not-italic
          prose-blockquote:text-muted-foreground
          prose-strong:text-foreground
          prose-strong:font-semibold"
        >
          <HighlightedContent
            html={note.content
              .replace(
                /```(\w*)\n/g,
                '<pre class="language-$1"><code class="language-$1">'
              )
              .replace(/```/g, "</code></pre>")
              .replace(
                /\$\$([\s\S]*?)\$\$/g,
                '<div class="math-block">$1</div>'
              )
              .replace(/\$(.*?)\$/g, '<span class="math-inline">$1</span>')}
          />
        </div>
      </div>
    </div>
  );
}
