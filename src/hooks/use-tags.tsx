"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

interface Tag {
  id: string;
  name: string;
  count: number;
}

export function useTags() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all tags
  const fetchTags = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/tags");

      if (!response.ok) {
        throw new Error("Failed to fetch tags");
      }

      const data = await response.json();
      setTags(data);
    } catch (error) {
      console.error("Error fetching tags:", error);
      toast.error("Failed to load tags");
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new tag
  const createTag = useCallback(async (name: string) => {
    try {
      setLoading(true);
      const response = await fetch("/api/tags", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create tag");
      }

      const newTag = await response.json();
      setTags((prev) => [...prev, { ...newTag, count: 0 }]);
      toast.success("Tag created successfully");
      return newTag;
    } catch (error: any) {
      console.error("Error creating tag:", error);
      toast.error(error.message || "Failed to create tag");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update a tag
  const updateTag = useCallback(async (id: string, name: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/tags/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update tag");
      }

      const updatedTag = await response.json();

      setTags((prev) =>
        prev.map((tag) =>
          tag.id === id ? { ...updatedTag, count: tag.count } : tag
        )
      );

      toast.success("Tag updated successfully");
      return updatedTag;
    } catch (error: any) {
      console.error("Error updating tag:", error);
      toast.error(error.message || "Failed to update tag");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete a tag
  const deleteTag = useCallback(async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/tags/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete tag");
      }

      setTags((prev) => prev.filter((tag) => tag.id !== id));
      toast.success("Tag deleted successfully");
      return true;
    } catch (error) {
      console.error("Error deleting tag:", error);
      toast.error("Failed to delete tag");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // Load tags on mount
  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  return {
    tags,
    loading,
    fetchTags,
    createTag,
    updateTag,
    deleteTag,
  };
}
