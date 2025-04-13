// app/dashboard/page.tsx
import { formatDistanceToNow } from "date-fns";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Plus,
  BookOpen,
  Clock,
  ScrollText,
  Search,
  Tag as TagIcon,
  Sparkles,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import ClientSearch from "@/components/client-search";
import { getNotes, getTags, getNoteCount } from "@/lib/notes/server-actions";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

// Loading component for Suspense fallback
function LoadingNotes() {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="h-8 w-32 bg-muted/30 rounded-md animate-pulse" />
          <div className="h-4 w-24 bg-muted/30 rounded-md mt-2 animate-pulse" />
        </div>
        <div className="flex gap-2 sm:gap-4 items-center">
          <div className="h-9 w-[200px] bg-muted/30 rounded-md animate-pulse" />
          <div className="h-9 w-24 bg-muted/30 rounded-md animate-pulse" />
        </div>
      </div>

      {/* Tags Skeleton */}
      <div className="flex flex-wrap gap-1.5">
        <div className="h-6 w-20 bg-muted/30 rounded-full animate-pulse" />
        <div className="h-6 w-16 bg-muted/30 rounded-full animate-pulse" />
        <div className="h-6 w-24 bg-muted/30 rounded-full animate-pulse" />
      </div>

      <Separator className="my-2 sm:my-4" />

      {/* Notes Grid Skeleton */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="group relative flex flex-col h-[200px] rounded-lg border border-border/50 bg-background p-4 animate-pulse"
          >
            {/* Note Header */}
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="h-5 w-3/4 bg-muted/30 rounded-md" />
              <div className="h-4 w-4 bg-muted/30 rounded-md" />
            </div>

            {/* Timestamp */}
            <div className="h-3 w-24 bg-muted/30 rounded-md mb-3" />

            {/* Content Lines */}
            <div className="space-y-2">
              <div className="h-3 w-full bg-muted/30 rounded-md" />
              <div className="h-3 w-5/6 bg-muted/30 rounded-md" />
              <div className="h-3 w-4/6 bg-muted/30 rounded-md" />
            </div>

            {/* Tags */}
            <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
              <div className="h-4 w-12 bg-muted/30 rounded-sm" />
              <div className="h-4 w-16 bg-muted/30 rounded-sm" />
              <div className="h-4 w-14 bg-muted/30 rounded-sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Separate component for note content
async function NoteContent({ tab, tag }: { tab: string; tag?: string }) {
  const notes = await getNotes({
    tab: tab as "all" | "favorites" | "recent",
    tagId: tag,
  });
  const tags = await getTags();
  const noteCount = await getNoteCount();

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1">
            My Notes
          </h1>
          <p className="text-sm text-muted-foreground">
            {`${noteCount} notes available`}
          </p>
        </div>
        <div className="flex gap-2 sm:gap-4 items-center">
          <ClientSearch notes={notes} />

          <Link href="/dashboard/notes/new">
            <Button className="flex items-center gap-2 shadow-sm">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Note</span>
              <span className="sm:hidden">New</span>
            </Button>
          </Link>
        </div>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <div className="flex items-center mr-1">
            <TagIcon className="h-4 w-4 mr-1.5 text-muted-foreground" />
            <span className="text-sm font-medium">Filter by:</span>
          </div>
          {tags.map((item) => (
            <Link
              key={item.id}
              href={`/dashboard?tag=${item.id}`}
              shallow={true}
            >
              <Badge
                variant={tag === item.id ? "default" : "outline"}
                className={cn(
                  "cursor-pointer hover:bg-secondary/80",
                  tag === item.id ? "bg-primary hover:bg-primary/90" : ""
                )}
              >
                {item.name}
              </Badge>
            </Link>
          ))}
          {tag && (
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="h-6 text-xs px-2">
                Clear filter
              </Button>
            </Link>
          )}
        </div>
      )}

      <Separator className="my-2 sm:my-4" />

      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {(() => {
          if (notes.length === 0) {
            return (
              <Card className="col-span-full flex flex-col items-center justify-center py-8 sm:py-16 px-4 border-dashed border-2 bg-muted/30">
                <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6 p-4 text-center max-w-md">
                  {tag ? (
                    <>
                      <div className="rounded-full bg-muted p-4 sm:p-5">
                        <Search className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
                      </div>
                      <div className="space-y-2">
                        <CardTitle className="text-xl sm:text-2xl">
                          No matching notes found
                        </CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                          Try adjusting your filter to find what you're looking
                          for.
                        </CardDescription>
                      </div>
                      <Link href="/dashboard">
                        <Button variant="outline">Clear filters</Button>
                      </Link>
                    </>
                  ) : (
                    <>
                      <div className="rounded-full bg-primary/10 p-4 sm:p-5 ring-2 sm:ring-4 ring-primary/5">
                        <ScrollText className="h-8 w-8 sm:h-12 sm:w-12 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <CardTitle className="text-xl sm:text-2xl">
                          Your notes journey begins here
                        </CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                          Create your first note to start organizing your
                          thoughts, ideas, and inspirations in one beautiful
                          place.
                        </CardDescription>
                      </div>
                      <Link href="/dashboard/notes/new">
                        <Button
                          size="default"
                          className="mt-2 flex items-center gap-2"
                        >
                          <Plus className="h-4 w-4" /> Create Your First Note
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </Card>
            );
          }

          return notes.map((note) => {
            const isRecent =
              Date.now() - new Date(note.updatedAt).getTime() <
              24 * 60 * 60 * 1000;

            return (
              <Link href={`/dashboard/notes/${note.id}`} key={note.id}>
                <div className="group relative flex flex-col h-full overflow-hidden rounded-lg border border-border/50 bg-background transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-[0_10px_40px_-25px_rgba(0,0,0,0.15)]">
                  {/* Gradient line animation on hover */}

                  {/* Recent badge */}
                  {isRecent && (
                    <div className="absolute right-3 bottom-3 z-10">
                      <div className="flex items-center gap-1 rounded-full border border-border/50 bg-background/80 px-2.5 py-1 shadow-sm backdrop-blur-sm">
                        <Sparkles className="h-3 w-3 text-primary" />
                        <span className="text-[10px] font-medium text-primary">
                          Recent
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Header */}
                  <div className="p-4 pb-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="line-clamp-1 text-base font-medium leading-tight text-foreground transition-colors group-hover:text-primary">
                        {note.title || "Untitled Note"}
                      </h3>
                      <BookOpen className="h-4 w-4 flex-shrink-0 text-muted-foreground/70 transition-all group-hover:scale-110 group-hover:text-primary" />
                    </div>
                    <p className="mt-1.5 text-[11px] font-medium tracking-wide text-muted-foreground/70">
                      {formatDistanceToNow(new Date(note.updatedAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>

                  {/* Content */}
                  <div className="flex-grow px-4 pb-3 pt-0">
                    <div className="min-h-[4.5rem] leading-relaxed">
                      {note.content ? (
                        <p
                          className="line-clamp-3 text-sm text-muted-foreground/90"
                          dangerouslySetInnerHTML={{
                            __html:
                              note.content
                                .replace(/<[^>]*>/g, " ")
                                .substring(0, 120) +
                              (note.content.length > 120 ? "\u2026" : ""),
                          }}
                        />
                      ) : (
                        <p className="text-sm italic text-muted-foreground/50">
                          No content
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tags */}
                  {note.tags.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-1.5 px-4 pb-4 pt-0">
                      {note.tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="inline-flex rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium tracking-wide text-secondary-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            );
          });
        })()}
      </div>
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { tab = "all", tag } = await searchParams;

  return (
    <div className="p-3 sm:p-6">
      <Suspense fallback={<LoadingNotes />}>
        <NoteContent tab={tab as string} tag={tag as string | undefined} />
      </Suspense>
    </div>
  );
}
