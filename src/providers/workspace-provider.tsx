"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import {
  creditsRef,
  noteFromSnap,
  notesCol,
  tagFromSnap,
  tagsCol,
  userRef,
} from "@/lib/notes-db";
import { STARTER_CREDITS } from "@/lib/firebase/config";
import type { Note, Tag } from "@/lib/types";

interface WorkspaceContextValue {
  user: User;
  notes: Note[];
  tags: Tag[];
  tagCounts: Record<string, number>;
  credits: number | null;
  ready: boolean;
  error: string | null;
  getNote: (id: string) => Note | undefined;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

/**
 * Realtime subscription to everything the signed-in user owns. Backed by the
 * Firestore offline cache, so the UI renders instantly on repeat visits and
 * keeps working without a connection.
 */
export function WorkspaceProvider({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [credits, setCredits] = useState<number | null>(null);
  const [notesReady, setNotesReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const uid = user.uid;
    setNotesReady(false);

    const unsubNotes = onSnapshot(
      query(notesCol(), where("userId", "==", uid)),
      (snap) => {
        setNotes(snap.docs.map(noteFromSnap));
        setNotesReady(true);
      },
      (err) => {
        console.error("[notes]", err);
        setError(err.code === "permission-denied"
          ? "Firestore rejected the request. Deploy firestore.rules to your Firebase project."
          : "Couldn't load your notes.");
        setNotesReady(true);
      }
    );

    const unsubTags = onSnapshot(
      tagsCol(uid),
      (snap) =>
        setTags(
          snap.docs
            .map(tagFromSnap)
            .sort((a, b) => a.name.localeCompare(b.name))
        ),
      (err) => console.error("[tags]", err)
    );

    const unsubCredits = onSnapshot(
      creditsRef(uid),
      (snap) => setCredits(snap.exists() ? Number(snap.data().amount ?? 0) : null),
      (err) => console.error("[credits]", err)
    );

    // Make sure the profile + starter credits exist (idempotent).
    (async () => {
      try {
        await setDoc(
          userRef(uid),
          {
            name: user.displayName ?? "",
            email: user.email ?? "",
            photoURL: user.photoURL ?? null,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        const c = await getDoc(creditsRef(uid));
        if (!c.exists()) {
          await setDoc(creditsRef(uid), {
            amount: STARTER_CREDITS,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn("[workspace bootstrap]", err);
      }
    })();

    return () => {
      unsubNotes();
      unsubTags();
      unsubCredits();
    };
    // Subscriptions are keyed on the uid; profile fields are refreshed on sign-in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.uid]);

  const value = useMemo<WorkspaceContextValue>(() => {
    const tagCounts: Record<string, number> = {};
    for (const note of notes) {
      if (note.isArchived) continue;
      for (const t of note.tagIds) tagCounts[t] = (tagCounts[t] ?? 0) + 1;
    }
    const byId = new Map(notes.map((n) => [n.id, n]));
    return {
      user,
      notes,
      tags,
      tagCounts,
      credits,
      ready: notesReady,
      error,
      getNote: (id: string) => byId.get(id),
    };
  }, [user, notes, tags, credits, notesReady, error]);

  return (
    <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}
