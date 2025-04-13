import { ServerNoteView } from "@/components/note/server-note-view";
import { ServerNotesList } from "@/components/note/server-notes-list";
import { Notebook, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { SidebarToggle } from "@/components/note/sidebar-toggle";

export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id: noteId } = await params;

  if (!noteId) {
    return <div>Invalid note ID</div>;
  }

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
          <ServerNotesList currentNoteId={noteId} />
        </div>
      </div>

      <div className="note-content-container flex-1 overflow-auto no-scrollbar transition-all">
        <div className="p-4 md:p-6 pt-14 md:pt-6">
          <ServerNoteView noteId={noteId} />
        </div>
      </div>
    </div>
  );
}
