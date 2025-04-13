import { prisma } from "@/lib/prisma";
import { Tag as TagIcon } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";

export async function ServerTagsList() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  // Server-side fetch of tags with count
  const tags = await prisma.$transaction(async (tx) => {
    // Get all tags for the user
    const userTags = await tx.tag.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        name: "asc",
      },
    });

    // Get counts for each tag
    const tagsWithCount = await Promise.all(
      userTags.map(async (tag) => {
        const count = await tx.note.count({
          where: {
            userId: user.id,
            isArchived: false,
            tags: {
              some: {
                id: tag.id,
              },
            },
          },
        });
        return {
          ...tag,
          count,
        };
      })
    );

    return tagsWithCount;
  });

  return (
    <div className="w-full">
      {tags.length === 0 ? (
        <div className="text-xs text-muted-foreground py-2 px-2">
          No tags yet
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/dashboard?tag=${tag.id}`}
              className="flex items-center rounded-md px-2 py-1.5 text-sm w-full text-left hover:bg-secondary/50 transition-colors group"
            >
              <TagIcon className="h-3.5 w-3.5 text-muted-foreground mr-2 group-hover:text-primary/70 transition-colors" />
              <span className="truncate group-hover:text-primary/90 transition-colors">
                {tag.name}
              </span>
              {tag.count > 0 && (
                <span className="ml-auto text-xs text-muted-foreground/70 bg-muted/50 px-1.5 py-0.5 rounded-full">
                  {tag.count}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
