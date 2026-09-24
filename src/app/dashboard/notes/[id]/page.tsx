import { NoteWorkspace } from "@/components/editor/note-workspace";

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NoteWorkspace id={id} />;
}
