"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronsRight, Menu, Plus, Search } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useAuth } from "@/providers/auth-provider";
import { WorkspaceProvider, useWorkspace } from "@/providers/workspace-provider";
import { ShellContext, type ShellContextValue } from "./shell-context";
import { Sidebar } from "./sidebar";
import { CommandMenu } from "./command-menu";
import { ShareDialog } from "./share-dialog";
import { Dialog, DrawerContent } from "@/components/ui/dialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LogoMark } from "@/components/ui/logo";
import { LoadingDots } from "@/components/ui/loading-dots";
import { createNote } from "@/lib/notes-db";
import { track } from "@/lib/firebase/analytics";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) return <ShellSplash />;

  return (
    <WorkspaceProvider user={user}>
      <ShellFrame>{children}</ShellFrame>
    </WorkspaceProvider>
  );
}

function ShellSplash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas">
      <div className="flex flex-col items-center gap-4 text-ink">
        <LogoMark className="size-8 animate-pop" />
        <LoadingDots className="text-ink/40" />
      </div>
    </div>
  );
}

function ShellFrame({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, error } = useWorkspace();
  const [commandOpen, setCommandOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [shareId, setShareId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("sidebar.collapsed") === "1");
    } catch {}
  }, []);
  const toggleSidebar = useCallback(() => {
    setCollapsed((c) => {
      try {
        localStorage.setItem("sidebar.collapsed", c ? "0" : "1");
      } catch {}
      return !c;
    });
  }, []);

  const newNote = useCallback<ShellContextValue["newNote"]>(
    (opts) => {
      const id = createNote(user.uid, { tagIds: opts?.tagIds, title: opts?.title });
      track("note_create");
      router.push(`/dashboard/notes/${id}`);
    },
    [router, user.uid]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      } else if (e.altKey && e.code === "KeyN") {
        e.preventDefault();
        newNote();
      } else if (mod && e.key === "\\") {
        e.preventDefault();
        toggleSidebar();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [newNote, toggleSidebar]);

  // Close the mobile drawer on navigation.
  useEffect(() => setNavOpen(false), [pathname]);

  const ctx = useMemo<ShellContextValue>(
    () => ({
      openCommand: () => setCommandOpen(true),
      openShare: (id) => setShareId(id),
      openMobileNav: () => setNavOpen(true),
      newNote,
    }),
    [newNote]
  );

  return (
    <ShellContext.Provider value={ctx}>
      <TooltipProvider>
        <div
          className={cn(
            "min-h-dvh bg-canvas transition-[grid-template-columns] duration-200 lg:grid",
            collapsed ? "lg:grid-cols-[0px_1fr]" : "lg:grid-cols-[248px_1fr]"
          )}
        >
          {/* Desktop sidebar */}
          <aside
            className={cn(
              "sticky top-0 hidden h-dvh overflow-hidden border-r border-line lg:block",
              collapsed && "border-r-0"
            )}
          >
            <div className="h-full w-[248px]">
              <Sidebar onCollapse={toggleSidebar} />
            </div>
          </aside>

          {/* Mobile top bar */}
          <header className="sticky top-0 z-30 flex h-12 items-center gap-1 border-b border-line bg-canvas/95 px-2 backdrop-blur lg:hidden">
            <button
              onClick={() => setNavOpen(true)}
              className="grid size-8 place-items-center rounded-md text-ink/60 hover:bg-hover"
              aria-label="Open navigation"
            >
              <Menu className="size-[18px]" />
            </button>
            <button
              onClick={() => setCommandOpen(true)}
              className="flex h-8 flex-1 items-center gap-2 rounded-md px-2 text-sm text-ink/45 hover:bg-hover"
            >
              <Search className="size-4" /> Search
            </button>
            <button
              onClick={() => newNote()}
              className="grid size-8 place-items-center rounded-md text-ink/60 hover:bg-hover"
              aria-label="New note"
            >
              <Plus className="size-[18px]" />
            </button>
          </header>

          <main className="relative min-w-0">
            {collapsed && (
              <button
                onClick={toggleSidebar}
                aria-label="Show sidebar"
                className="fixed left-2 top-2 z-40 hidden size-8 place-items-center rounded-md text-ink/50 hover:bg-hover hover:text-ink lg:grid"
              >
                <ChevronsRight className="size-4" />
              </button>
            )}
            {error && (
              <div className="mx-4 mt-4 rounded-lg bg-danger-tint px-4 py-3 text-sm text-danger sm:mx-8">{error}</div>
            )}
            {children}
          </main>
        </div>

        <Dialog open={navOpen} onOpenChange={setNavOpen}>
          <DrawerContent aria-describedby={undefined} className="overflow-hidden bg-canvas">
            <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
            <Sidebar onNavigate={() => setNavOpen(false)} />
          </DrawerContent>
        </Dialog>

        <CommandMenu
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onNewNote={(title) => newNote({ title })}
        />
        <ShareDialog noteId={shareId} onClose={() => setShareId(null)} />
      </TooltipProvider>
    </ShellContext.Provider>
  );
}
