import { redirect } from "next/navigation";

// Editing and reading are the same screen now — keep old links working.
export default async function LegacyEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/dashboard/notes/${id}`);
}
