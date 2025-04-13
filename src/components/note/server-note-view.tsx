import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { NoteActionButtons } from "@/components/note/note-action-buttons";
import { formatDate } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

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
      <div className="flex flex-col items-center justify-center h-full p-4 text-center">
        <h2 className="text-2xl font-semibold mb-2">Note not found</h2>
        <p className="text-muted-foreground mb-4">
          The note you are looking for does not exist or has been deleted.
        </p>
        <Link href="/dashboard">
          <Button>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Return to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link href="/dashboard" className="mb-4 md:block hidden">
          <Button variant="ghost" className="flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>
        </Link>

        {/* Client component for action buttons */}
        <NoteActionButtons note={note} />
      </div>

      <div className="space-y-4">
        <h1 className="text-3xl font-bold break-words">{note.title}</h1>

        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <div>Created: {formatDate(note.createdAt)}</div>
          {note.updatedAt && <div>Updated: {formatDate(note.updatedAt)}</div>}
        </div>

        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {note.tags.map((tag) => (
              <Badge key={tag.id} variant="outline">
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        <div className="prose dark:prose-invert max-w-none prose-sm sm:prose-base overflow-x-auto prose-img:rounded-md prose-pre:bg-muted prose-pre:text-muted-foreground prose-headings:font-semibold">
          <div
            dangerouslySetInnerHTML={{
              __html: note.content
                .replace(/```(\w*)\n/g, '<pre class="language-$1">')
                .replace(/```/g, "</pre>"),
            }}
          />
        </div>
      </div>
    </div>
  );
}
