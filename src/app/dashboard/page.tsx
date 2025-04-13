// app/dashboard/page.tsx
import { formatDistanceToNow } from "date-fns";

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

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const tab = searchParams?.tab || "all";
  const tagId = searchParams?.tag;

  try {
    const notes = await getNotes({
      tab: tab as "all" | "favorites" | "recent",
      tagId,
    });
    const tags = await getTags();
    const noteCount = await getNoteCount();

    return (
      <div className="space-y-4 sm:space-y-6 p-3 sm:p-6">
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
            {tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/dashboard?tag=${tag.id}`}
                shallow={true}
              >
                <Badge
                  variant={searchParams?.tag === tag.id ? "default" : "outline"}
                  className={cn(
                    "cursor-pointer hover:bg-secondary/80",
                    searchParams?.tag === tag.id
                      ? "bg-primary hover:bg-primary/90"
                      : ""
                  )}
                >
                  {tag.name}
                </Badge>
              </Link>
            ))}
            {searchParams?.tag && (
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
                    {searchParams?.tag ? (
                      <>
                        <div className="rounded-full bg-muted p-4 sm:p-5">
                          <Search className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
                        </div>
                        <div className="space-y-2">
                          <CardTitle className="text-xl sm:text-2xl">
                            No matching notes found
                          </CardTitle>
                          <CardDescription className="text-sm sm:text-base">
                            Try adjusting your filter to find what you're
                            looking for.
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
                  <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-md hover:border-primary/30 flex flex-col h-full relative">
                    <div
                      className={cn(
                        "h-1 w-full bg-gradient-to-r absolute inset-x-0 top-0",
                        note.tags.length > 0
                          ? "from-primary/80 to-primary/40"
                          : "from-muted-foreground/30 to-muted-foreground/10"
                      )}
                    />
                    {isRecent && (
                      <div className="absolute top-3 right-3">
                        <div className="bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-medium px-1.5 py-0.5 rounded-sm flex items-center gap-1">
                          <Sparkles className="h-3 w-3" />
                          <span>Recent</span>
                        </div>
                      </div>
                    )}
                    <CardHeader className="pb-2 pt-4">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg sm:text-xl line-clamp-1 group-hover:text-primary transition-colors">
                          {note.title}
                        </CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      {note.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {note.tags.map((tag) => (
                            <Badge
                              key={tag.id}
                              variant="secondary"
                              className="text-xs font-normal"
                            >
                              {tag.name}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardHeader>
                    <CardContent className="text-sm flex-1">
                      <div className="line-clamp-3 text-muted-foreground min-h-[4.5rem]">
                        {note.content ? (
                          <span
                            dangerouslySetInnerHTML={{
                              __html:
                                note.content
                                  .replace(/<[^>]*>/g, " ")
                                  .substring(0, 120) +
                                (note.content.length > 120 ? "\u2026" : ""),
                            }}
                          />
                        ) : (
                          <span className="italic text-muted-foreground/70">
                            No content
                          </span>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter className="pt-2 border-t text-xs text-muted-foreground flex items-center gap-2 mt-auto">
                      <Clock className="h-3 w-3" />
                      <span>
                        {formatDistanceToNow(new Date(note.updatedAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </CardFooter>
                  </Card>
                </Link>
              );
            });
          })()}
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error loading dashboard data:", error);
    redirect("/login");
  }
}
