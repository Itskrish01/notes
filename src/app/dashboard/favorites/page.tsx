import { getNotes, getTags } from "@/lib/notes/server-actions";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { ClientFavorites } from "@/components/note/client-favorites";

export default async function FavoritesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const [notes, tags] = await Promise.all([
    getNotes({ tab: "favorites" }),
    getTags(),
  ]);

  return <ClientFavorites initialNotes={notes} initialTags={tags} />;
}
