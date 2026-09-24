"use client";

import { useEffect, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Reaction = "like" | "dislike";
const key = (id: string) => `reaction:${id}`;

/**
 * Counts arrive server-rendered; Firestore is only downloaded when a reader
 * actually reacts, keeping the public page light.
 */
export function Reactions({
  noteId,
  initial,
}: {
  noteId: string;
  initial: { like: number; dislike: number };
}) {
  const [counts, setCounts] = useState(initial);
  const [mine, setMine] = useState<Reaction | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key(noteId));
      if (stored === "like" || stored === "dislike") setMine(stored);
    } catch {}
  }, [noteId]);

  async function react(type: Reaction) {
    if (busy) return;
    setBusy(true);
    const prev = mine;
    const next = prev === type ? null : type;
    setMine(next);
    setCounts((c) => {
      const n = { ...c };
      if (prev) n[prev] = Math.max(0, n[prev] - 1);
      if (next) n[next] += 1;
      return n;
    });
    try {
      const [{ doc, setDoc, deleteDoc, serverTimestamp }, { signInAnonymously }, { getDb }, { getFirebaseAuth }] =
        await Promise.all([
          import("firebase/firestore"),
          import("firebase/auth"),
          import("@/lib/firebase/db"),
          import("@/lib/firebase/auth"),
        ]);
      const auth = getFirebaseAuth();
      await auth.authStateReady();
      const uid = auth.currentUser?.uid ?? (await signInAnonymously(auth)).user.uid;
      const ref = doc(getDb(), "notes", noteId, "reactions", uid);
      if (next) await setDoc(ref, { type: next, createdAt: serverTimestamp() });
      else await deleteDoc(ref);
      try {
        if (next) localStorage.setItem(key(noteId), next);
        else localStorage.removeItem(key(noteId));
      } catch {}
    } catch (e) {
      setMine(prev);
      setCounts((c) => {
        const n = { ...c };
        if (next) n[next] = Math.max(0, n[next] - 1);
        if (prev) n[prev] += 1;
        return n;
      });
      const code = (e as { code?: string }).code ?? "";
      toast.error(
        code.includes("operation-not-allowed") || code.includes("admin-restricted")
          ? "Log in to react to this note."
          : "Couldn't save your reaction."
      );
    } finally {
      setBusy(false);
    }
  }

  const btn = (type: Reaction, Icon: typeof ThumbsUp, label: string) => (
    <button
      onClick={() => react(type)}
      aria-pressed={mine === type}
      aria-label={label}
      className={cn(
        "flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors duration-200",
        mine === type ? "bg-primary-tint text-primary" : "text-ink/70 hover:bg-hover"
      )}
    >
      <Icon className={cn("size-4", mine === type && "fill-current")} />
      <span className="tabular-nums">{counts[type]}</span>
    </button>
  );

  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5">
      {btn("like", ThumbsUp, "Like")}
      <span className="h-5 w-px bg-line-strong" />
      {btn("dislike", ThumbsDown, "Dislike")}
    </div>
  );
}
