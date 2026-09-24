import { NotesBrowser } from "@/components/app/notes-browser";

export default async function TagPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NotesBrowser view="tag" tagId={id} />;
}
