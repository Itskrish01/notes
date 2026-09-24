import type { Metadata } from "next";
import { NotesBrowser } from "@/components/app/notes-browser";

export const metadata: Metadata = { title: "Archive" };

export default function ArchivedPage() {
  return <NotesBrowser view="archived" />;
}
