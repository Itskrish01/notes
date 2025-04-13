import { useState } from "react";
import { toast } from "sonner";

export function useAI() {
  const [loadingTitle, setLoadingTitle] = useState(false);
  const [loadingRephrase, setLoadingRephrase] = useState(false);

  // Generate a title based on content
  const generateTitle = async (content: string) => {
    if (!content) {
      toast.error("Please add some content first");
      return null;
    }

    try {
      setLoadingTitle(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "generateTitle",
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate title");
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error("Error generating title:", error);
      toast.error("Could not generate title");
      return null;
    } finally {
      setLoadingTitle(false);
    }
  };

  // Rephrase content
  const rephraseContent = async (content: string) => {
    if (!content) {
      toast.error("Please add some content first");
      return null;
    }

    try {
      setLoadingRephrase(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "rephraseContent",
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to rephrase content");
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      console.error("Error rephrasing content:", error);
      toast.error("Could not rephrase content");
      return null;
    } finally {
      setLoadingRephrase(false);
    }
  };

  return {
    generateTitle,
    rephraseContent,
    loadingTitle,
    loadingRephrase,
  };
}
