import { NoteWorkspace } from "@/components/editor/note-workspace";
import { NoteListPane } from "@/components/app/note-list-pane";

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="flex min-h-dvh">
      <NoteListPane activeId={id} />
      <div className="min-w-0 flex-1">
        <NoteWorkspace id={id} />
      </div>
    </div>
  );
}
