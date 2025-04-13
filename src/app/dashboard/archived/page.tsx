import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ClientArchived from "@/components/archived/client-archived";

export default async function ArchivedNotesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch archived notes on the server
  const notes = await prisma.note.findMany({
    where: {
      userId: user.id,
      isArchived: true,
    },
    include: {
      tags: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  // Format dates for serialization
  const formattedNotes = notes.map((note) => ({
    ...note,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold">Archived Notes</h1>
      </div>

      <ClientArchived initialNotes={formattedNotes} />
    </div>
  );
}
