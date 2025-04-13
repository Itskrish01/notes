// show list of tags from backend

import React from "react";
import { useTags } from "@/hooks/use-tags";
import { Tag as TagIcon } from "lucide-react";
import { Badge } from "../ui/badge";
import { useRouter } from "next/navigation";

interface Tag {
  id: string;
  name: string;
}

const TagsList: React.FC = () => {
  const { tags, loading } = useTags();
  const router = useRouter();

  // Navigate to filtered notes by tag
  const handleTagClick = (tagId: string) => {
    router.push(`/dashboard?tag=${tagId}`);
  };

  if (loading) {
    return (
      <div className="text-xs text-muted-foreground animate-pulse py-2">
        Loading tags...
      </div>
    );
  }

  return (
    <div className="w-full">
      {tags.length === 0 ? (
        <div className="text-xs text-muted-foreground py-2 px-2">
          No tags yet
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => handleTagClick(tag.id)}
              className="flex items-center rounded-md px-2 py-1.5 text-sm w-full text-left hover:bg-secondary/50 transition-colors"
            >
              <TagIcon className="h-3.5 w-3.5 text-muted-foreground mr-2" />
              <span className="truncate">{tag.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TagsList;
