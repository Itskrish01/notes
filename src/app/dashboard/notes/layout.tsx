// create a note view layout
import { Suspense } from "react";
import { Notebook, ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { SidebarToggle } from "@/components/note/sidebar-toggle";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ServerNotesList } from "@/components/note/server-notes-list";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

// Loading skeleton for the notes list sidebar
function NotesListSkeleton() {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="h-9 bg-muted/30 rounded-md animate-pulse" />
      </div>

      <div className="p-3 border-b">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <div className="w-full h-9 bg-muted/30 rounded-md animate-pulse" />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="py-2">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="flex flex-col px-4 py-3 border-l-2 border-l-transparent"
            >
              <div className="flex justify-between items-start gap-2">
                <div className="h-5 w-3/4 bg-muted/30 rounded-md animate-pulse" />
                <div className="h-4 w-4 bg-muted/30 rounded-md animate-pulse" />
              </div>

              <div className="h-4 w-5/6 bg-muted/30 rounded-md mt-1 animate-pulse" />

              <div className="flex items-center mt-2 gap-2">
                <div className="h-3 w-24 bg-muted/30 rounded-md animate-pulse" />
                <div className="h-4 w-16 bg-muted/30 rounded-full animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export default async function NoteViewLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id: noteId } = await params;

  return (
    <div className="flex h-full relative">
      <Link
        href="/dashboard"
        className="absolute top-3 left-4 z-50 flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors md:hidden"
      >
        <ArrowLeft size={16} className="mr-1" />
        <span>Back</span>
      </Link>

      <SidebarToggle />

      <div className="sidebar-container fixed inset-y-0 left-0 sm:z-40 z-[100] w-64 sm:w-72 border-r bg-background/95 backdrop-blur-sm md:relative transition-all">
        <div className="h-14 border-b flex items-center px-4 sticky top-0 bg-background/95 backdrop-blur-sm z-10">
          <Notebook size={18} className="text-primary mr-2" />
          <h2 className="font-semibold sidebar-header-text transition-opacity">
            My Notes
          </h2>
        </div>

        <div className="h-[calc(100%-56px)] notes-list-container">
          <Suspense fallback={<NotesListSkeleton />}>
            <ServerNotesList currentNoteId={noteId} />
          </Suspense>
        </div>
      </div>

      <div className="note-content-container flex-1 overflow-auto no-scrollbar transition-all">
        {children}
      </div>
    </div>
  );
}
