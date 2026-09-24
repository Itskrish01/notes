import type { Metadata } from "next";
import { NotesBrowser } from "@/components/app/notes-browser";

export const metadata: Metadata = { title: "Published" };

export default function PublishedPage() {
  return <NotesBrowser view="published" />;
}
