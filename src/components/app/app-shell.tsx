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
        <LoadingDots className="text-muted" />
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
          data-collapsed={collapsed}
          className={cn(
            "group/shell min-h-dvh bg-canvas transition-[grid-template-columns] duration-200 lg:grid",
            collapsed ? "lg:grid-cols-[0px_1fr]" : "lg:grid-cols-[264px_1fr]"
          )}
        >
          {/* Desktop sidebar */}
          <aside
            className={cn(
              "sticky top-0 hidden h-dvh overflow-hidden border-r border-line bg-surface lg:block",
              collapsed && "border-r-0"
            )}
          >
            <div className="h-full w-[264px]">
              <Sidebar onCollapse={toggleSidebar} />
            </div>
          </aside>

          {/* Mobile top bar */}
          <header className="sticky top-0 z-30 flex h-14 items-center gap-1.5 border-b border-line bg-canvas/80 px-2.5 backdrop-blur-xl lg:hidden">
            <button
              onClick={() => setNavOpen(true)}
              className="grid size-9 place-items-center rounded-full text-body hover:bg-hover"
              aria-label="Open navigation"
            >
              <Menu className="size-[18px]" />
            </button>
            <button
              onClick={() => setCommandOpen(true)}
              className="flex h-9 flex-1 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-sm text-muted"
            >
              <Search className="size-4" /> Search
            </button>
            <button
              onClick={() => newNote()}
              className="grid size-9 place-items-center rounded-full border border-primary bg-surface text-primary hover:bg-primary-tint"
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
                className="fixed left-3 top-3 z-40 hidden size-9 place-items-center rounded-full border border-line bg-surface text-muted hover:text-primary lg:grid"
              >
                <ChevronsRight className="size-4" />
              </button>
            )}
            {error && (
              <div className="mx-4 mt-4 rounded-2xl border border-danger/30 bg-danger-tint px-4 py-3 text-sm text-danger sm:mx-8">{error}</div>
            )}
            {children}
          </main>
        </div>

        <Dialog open={navOpen} onOpenChange={setNavOpen}>
          <DrawerContent aria-describedby={undefined} className="overflow-hidden bg-surface">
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
