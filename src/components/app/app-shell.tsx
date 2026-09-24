"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Menu, Search, Plus } from "lucide-react";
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
import { Waveform } from "@/components/ui/waveform";
import { createNote } from "@/lib/notes-db";
import { track } from "@/lib/firebase/analytics";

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
      <div className="flex flex-col items-center gap-5 text-ink">
        <LogoMark className="size-8" />
        <Waveform bars={5} />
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
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [newNote]);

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
        <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[288px_1fr]">
          {/* Desktop sidebar — a floating dark chamber */}
          <aside className="sticky top-0 hidden h-dvh p-3 pr-0 lg:block">
            <div className="h-full overflow-hidden rounded-[32px]">
              <Sidebar />
            </div>
          </aside>

          {/* Mobile top bar */}
          <header className="sticky top-0 z-30 flex items-center gap-2 bg-canvas/90 px-3 py-3 backdrop-blur lg:hidden">
            <button
              onClick={() => setNavOpen(true)}
              className="grid size-11 place-items-center rounded-full border-2 border-line bg-surface"
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </button>
            <button
              onClick={() => setCommandOpen(true)}
              className="flex h-11 flex-1 items-center gap-2 rounded-full border-2 border-line bg-surface px-4 text-[15px] text-muted"
            >
              <Search className="size-[18px]" /> Search notes
            </button>
            <button
              onClick={() => newNote()}
              className="grid size-11 place-items-center rounded-full border-2 border-vast bg-lavender text-vast"
              aria-label="New note"
            >
              <Plus className="size-5" />
            </button>
          </header>

          <main className="min-w-0">
            {error && (
              <div className="mx-3 mt-3 rounded-[20px] border-2 border-ember bg-ember/15 px-5 py-3 text-[15px] lg:mx-6">
                {error}
              </div>
            )}
            {children}
          </main>
        </div>

        <Dialog open={navOpen} onOpenChange={setNavOpen}>
          <DrawerContent aria-describedby={undefined} className="overflow-hidden">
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
