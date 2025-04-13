// show list of tags from backend

import React, { useState, useEffect } from "react";
import { useTags } from "@/hooks/use-tags";
import { Tag } from "lucide-react";
import { Button } from "../ui/button";
interface Tag {
  id: string;
  name: string;
}

const TagsList: React.FC = () => {
  const { tags, loading } = useTags();

  if (loading) {
    return <div>Loading tags...</div>;
  }

  return (
    <div className="mt-2">
      {tags.length === 0 ? (
        <p>No tags found.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag.id} className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Tag className="h-5 w-5" />
                {tag.name}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TagsList;
