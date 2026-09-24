import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
  type DocumentSnapshot,
} from "firebase/firestore";
import { getDb } from "./firebase/db";
import { countWords, htmlToText, makeExcerpt } from "./text";
import type { Note, Tag } from "./types";

export const notesCol = () => collection(getDb(), "notes");
export const noteRef = (id: string) => doc(getDb(), "notes", id);
export const tagsCol = (uid: string) => collection(getDb(), "users", uid, "tags");
export const userRef = (uid: string) => doc(getDb(), "users", uid);
export const creditsRef = (uid: string) => doc(getDb(), "credits", uid);

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === "number") return value;
  if (typeof value === "string") return new Date(value).getTime();
  return Date.now();
}

export function noteFromSnap(
  snap: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>
): Note {
  const d = snap.data({ serverTimestamps: "estimate" }) ?? {};
  return {
    id: snap.id,
    userId: d.userId,
    title: d.title ?? "",
    content: d.content ?? "",
    excerpt: d.excerpt ?? "",
    wordCount: d.wordCount ?? 0,
    tagIds: Array.isArray(d.tagIds) ? d.tagIds : [],
    isFavorite: !!d.isFavorite,
    isArchived: !!d.isArchived,
    isPublic: !!d.isPublic,
    authorName: d.authorName,
    createdAt: toMillis(d.createdAt),
    updatedAt: toMillis(d.updatedAt),
  };
}

export function tagFromSnap(snap: QueryDocumentSnapshot<DocumentData>): Tag {
  const d = snap.data({ serverTimestamps: "estimate" });
  return { id: snap.id, name: d.name ?? "", createdAt: toMillis(d.createdAt) };
}

/**
 * Creates a note and returns its id immediately. The write is committed to
 * the local cache synchronously, so navigation can happen without waiting.
 */
export function createNote(
  uid: string,
  init: { title?: string; content?: string; tagIds?: string[] } = {}
): string {
  const ref = doc(notesCol());
  const content = init.content ?? "";
  const text = htmlToText(content);
  void setDoc(ref, {
    userId: uid,
    title: init.title ?? "",
    content,
    excerpt: makeExcerpt(content),
    wordCount: countWords(text),
    tagIds: init.tagIds ?? [],
    isFavorite: false,
    isArchived: false,
    isPublic: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export function saveNote(id: string, data: { title: string; content: string }) {
  const text = htmlToText(data.content);
  return updateDoc(noteRef(id), {
    title: data.title,
    content: data.content,
    excerpt: makeExcerpt(data.content),
    wordCount: countWords(text),
    updatedAt: serverTimestamp(),
  });
}

export function patchNote(
  id: string,
  data: Partial<Pick<Note, "isFavorite" | "isArchived" | "isPublic" | "authorName" | "tagIds">>,
  touch = false
) {
  return updateDoc(noteRef(id), {
    ...data,
    ...(touch ? { updatedAt: serverTimestamp() } : {}),
  });
}

export function setNoteTags(id: string, tagIds: string[]) {
  return updateDoc(noteRef(id), { tagIds });
}

export function addTagToNote(id: string, tagId: string) {
  return updateDoc(noteRef(id), { tagIds: arrayUnion(tagId) });
}

export function removeTagFromNote(id: string, tagId: string) {
  return updateDoc(noteRef(id), { tagIds: arrayRemove(tagId) });
}

export function deleteNote(id: string) {
  return deleteDoc(noteRef(id));
}

export function duplicateNote(uid: string, note: Note) {
  return createNote(uid, {
    title: note.title ? `${note.title} (copy)` : "",
    content: note.content,
    tagIds: note.tagIds,
  });
}

/* ------------------------------ Tags ------------------------------ */

export function createTag(uid: string, name: string): string {
  const ref = doc(tagsCol(uid));
  void setDoc(ref, { name: name.trim().slice(0, 40), createdAt: serverTimestamp() });
  return ref.id;
}

export function renameTag(uid: string, tagId: string, name: string) {
  return updateDoc(doc(tagsCol(uid), tagId), { name: name.trim().slice(0, 40) });
}

/** Deletes a tag and detaches it from every note that uses it. */
export async function deleteTag(uid: string, tagId: string, notes: Note[]) {
  const db = getDb();
  const affected = notes.filter((n) => n.tagIds.includes(tagId));
  for (let i = 0; i < affected.length; i += 400) {
    const batch = writeBatch(db);
    for (const note of affected.slice(i, i + 400)) {
      batch.update(noteRef(note.id), { tagIds: arrayRemove(tagId) });
    }
    await batch.commit();
  }
  await deleteDoc(doc(tagsCol(uid), tagId));
}

/* --------------------------- Bulk ops ----------------------------- */

export async function deleteNotes(ids: string[]) {
  const db = getDb();
  for (let i = 0; i < ids.length; i += 400) {
    const batch = writeBatch(db);
    for (const id of ids.slice(i, i + 400)) batch.delete(noteRef(id));
    await batch.commit();
  }
}

/** Removes everything a user owns (used before deleting the auth account). */
export async function deleteAllUserData(uid: string) {
  const db = getDb();
  const notes = await getDocs(query(notesCol(), where("userId", "==", uid)));
  await deleteNotes(notes.docs.map((d) => d.id));
  const tags = await getDocs(tagsCol(uid));
  const batch = writeBatch(db);
  tags.docs.forEach((t) => batch.delete(t.ref));
  batch.delete(userRef(uid));
  await batch.commit();
}
