"use client";

import { createContext, useContext } from "react";

export interface ShellContextValue {
  openCommand: () => void;
  openShare: (noteId: string) => void;
  openMobileNav: () => void;
  newNote: (opts?: { tagIds?: string[]; title?: string }) => void;
}

export const ShellContext = createContext<ShellContextValue | null>(null);

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used inside <AppShell>");
  return ctx;
}
