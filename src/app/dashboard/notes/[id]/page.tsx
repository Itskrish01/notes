"use client";

import { useParams } from "next/navigation";
import { NoteView } from "@/components/note/note-view";
import { NotesList } from "@/components/note/notes-list";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  PanelLeftClose,
  PanelLeft,
  ChevronLeft,
  ChevronRight,
  Notebook,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function NotePage() {
  const params = useParams<{ id: string }>();
  const noteId = params?.id || "";
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Check screen size on load and resize
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Auto-close sidebar on mobile
      if (mobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    // Check on initial load
    checkScreenSize();

    // Add resize listener
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Toggle sidebar
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (!noteId) {
    return <div>Invalid note ID</div>;
  }

  return (
    <div className="flex h-full relative">
      {/* Back button to dashboard for mobile */}
      <Link
        href="/dashboard"
        className={cn(
          "absolute top-3 left-4 z-50 flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors md:hidden",
          sidebarOpen && "hidden"
        )}
      >
        <ArrowLeft size={16} className="mr-1" />
        <span>Back</span>
      </Link>

      {/* Mobile sidebar toggle */}
      <Button
        variant="outline"
        size="sm"
        onClick={toggleSidebar}
        className={cn(
          "absolute top-3 z-50 transition-all md:hidden",
          sidebarOpen ? "left-[256px] sm:left-[294px] shadow-sm" : "right-4"
        )}
        aria-label={sidebarOpen ? "Close sidebar" : "Open notes list"}
      >
        {sidebarOpen ? (
          <PanelLeftClose size={16} className="mr-1" />
        ) : (
          <PanelLeft size={16} className="mr-1" />
        )}
        <span className="text-xs">{sidebarOpen ? "Hide" : "Notes"}</span>
      </Button>

      {/* Desktop toggle button - more subtle */}
      <Button
        variant={sidebarOpen ? "ghost" : "outline"}
        size="icon"
        onClick={toggleSidebar}
        className={cn(
          "absolute -left-3 top-24 z-50 hidden md:flex h-6 w-6 rounded-full shadow-sm transition-all",
          sidebarOpen ? "translate-x-[285px]" : "translate-x-3 bg-background"
        )}
        aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
      >
        {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </Button>

      {/* Notes List Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 sm:w-72 border-r bg-background/95 backdrop-blur-sm transition-all duration-200 ease-in-out md:relative",
          sidebarOpen
            ? "translate-x-0 shadow-lg md:shadow-none"
            : "-translate-x-full md:-translate-x-[calc(100%-5px)] md:w-5 md:opacity-60 md:hover:opacity-100"
        )}
      >
        {/* Sidebar header */}
        <div className="h-14 border-b flex items-center px-4 sticky top-0 bg-background/95 backdrop-blur-sm z-10">
          <Notebook size={18} className="text-primary mr-2" />
          <h2
            className={cn(
              "font-semibold transition-opacity",
              !sidebarOpen && "md:opacity-0"
            )}
          >
            My Notes
          </h2>
        </div>

        {/* Notes list */}
        <div
          className={cn("h-[calc(100%-56px)]", !sidebarOpen && "md:invisible")}
        >
          <NotesList currentNoteId={noteId} />
        </div>

        {/* Narrow mode indicator (desktop only) */}
        {!sidebarOpen && (
          <div className="absolute inset-y-0 right-0 w-1 bg-primary/10 hidden md:block" />
        )}
      </div>

      {/* Backdrop for mobile - with subtle blur */}
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden transition-all"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}

      {/* Note View */}
      <div
        className={cn(
          "flex-1 overflow-auto no-scrollbar transition-all duration-200 ease-in-out",
          sidebarOpen ? "md:ml-0" : "md:ml-1"
        )}
      >
        <div
          className={cn(
            "p-4 md:p-6",
            !sidebarOpen && !isMobile ? "pt-6" : "pt-14 md:pt-6"
          )}
        >
          <NoteView noteId={noteId} />
        </div>
      </div>
    </div>
  );
}
