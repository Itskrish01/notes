import type { Metadata } from "next";
import { NotesBrowser } from "@/components/app/notes-browser";

export const metadata: Metadata = { title: "Favorites" };

export default function FavoritesPage() {
  return <NotesBrowser view="favorites" />;
}
