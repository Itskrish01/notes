import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function useAI() {
  const router = useRouter();
  const [loadingTitle, setLoadingTitle] = useState(false);
  const [loadingRephrase, setLoadingRephrase] = useState(false);
  const [loadingSummarize, setLoadingSummarize] = useState(false);
  const [loadingExpand, setLoadingExpand] = useState(false);
  const [loadingTranslate, setLoadingTranslate] = useState(false);
  const [loadingSentiment, setLoadingSentiment] = useState(false);
  const [loadingKeyPoints, setLoadingKeyPoints] = useState(false);
  const [loadingFixGrammar, setLoadingFixGrammar] = useState(false);
  const [loadingCustomPrompt, setLoadingCustomPrompt] = useState(false);

  // Helper function to refresh the UI to update credit count
  const refreshCredits = () => {
    // Use router.refresh() to refresh the server components
    router.refresh();
  };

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
      // Refresh to update credit count
      refreshCredits();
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
      // Refresh to update credit count
      refreshCredits();
      return data.result;
    } catch (error) {
      console.error("Error rephrasing content:", error);
      toast.error("Could not rephrase content");
      return null;
    } finally {
      setLoadingRephrase(false);
    }
  };

  // Summarize content
  const summarizeContent = async (content: string) => {
    if (!content) {
      toast.error("Please add some content first");
      return null;
    }

    try {
      setLoadingSummarize(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "summarizeContent",
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to summarize content");
      }

      const data = await response.json();
      // Refresh to update credit count
      refreshCredits();
      return data.result;
    } catch (error) {
      console.error("Error summarizing content:", error);
      toast.error("Could not summarize content");
      return null;
    } finally {
      setLoadingSummarize(false);
    }
  };

  // Expand content
  const expandContent = async (content: string) => {
    if (!content) {
      toast.error("Please add some content first");
      return null;
    }

    try {
      setLoadingExpand(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "expandContent",
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to expand content");
      }

      const data = await response.json();
      // Refresh to update credit count
      refreshCredits();
      return data.result;
    } catch (error) {
      console.error("Error expanding content:", error);
      toast.error("Could not expand content");
      return null;
    } finally {
      setLoadingExpand(false);
    }
  };

  // Translate content
  const translateContent = async (content: string, targetLanguage: string) => {
    if (!content) {
      toast.error("Please add some content first");
      return null;
    }

    try {
      setLoadingTranslate(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "translateContent",
          content,
          targetLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to translate content");
      }

      const data = await response.json();
      // Refresh to update credit count
      refreshCredits();
      return data.result;
    } catch (error) {
      console.error("Error translating content:", error);
      toast.error("Could not translate content");
      return null;
    } finally {
      setLoadingTranslate(false);
    }
  };

  // Analyze sentiment
  const analyzeSentiment = async (content: string) => {
    if (!content) {
      toast.error("Please add some content first");
      return null;
    }

    try {
      setLoadingSentiment(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "analyzeSentiment",
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to analyze sentiment");
      }

      const data = await response.json();
      // Refresh to update credit count
      refreshCredits();
      return data.result;
    } catch (error) {
      console.error("Error analyzing sentiment:", error);
      toast.error("Could not analyze sentiment");
      return null;
    } finally {
      setLoadingSentiment(false);
    }
  };

  // Extract key points
  const extractKeyPoints = async (content: string) => {
    if (!content) {
      toast.error("Please add some content first");
      return null;
    }

    try {
      setLoadingKeyPoints(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "extractKeyPoints",
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to extract key points");
      }

      const data = await response.json();
      // Refresh to update credit count
      refreshCredits();
      return data.result;
    } catch (error) {
      console.error("Error extracting key points:", error);
      toast.error("Could not extract key points");
      return null;
    } finally {
      setLoadingKeyPoints(false);
    }
  };

  // Fix grammar and spelling
  const fixGrammarAndSpelling = async (content: string) => {
    if (!content) {
      toast.error("Please add some content first");
      return null;
    }

    try {
      setLoadingFixGrammar(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "fixGrammarAndSpelling",
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to fix grammar and spelling");
      }

      const data = await response.json();
      // Refresh to update credit count
      refreshCredits();
      return data.result;
    } catch (error) {
      console.error("Error fixing grammar and spelling:", error);
      toast.error("Could not fix grammar and spelling");
      return null;
    } finally {
      setLoadingFixGrammar(false);
    }
  };

  // Process custom prompt
  const processCustomPrompt = async (content: string, userPrompt: string) => {
    if (!userPrompt) {
      toast.error("Please provide a prompt");
      return null;
    }

    try {
      setLoadingCustomPrompt(true);
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "customPrompt",
          content: content || "",
          userPrompt,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error === "Word limit exceeded") {
          throw new Error(errorData.message);
        }
        throw new Error("Failed to process custom prompt");
      }

      const data = await response.json();
      // Refresh to update credit count
      refreshCredits();
      return data.result;
    } catch (error) {
      console.error("Error processing custom prompt:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not process custom prompt"
      );
      return null;
    } finally {
      setLoadingCustomPrompt(false);
    }
  };

  return {
    generateTitle,
    rephraseContent,
    summarizeContent,
    expandContent,
    translateContent,
    analyzeSentiment,
    extractKeyPoints,
    fixGrammarAndSpelling,
    processCustomPrompt,
    loadingTitle,
    loadingRephrase,
    loadingSummarize,
    loadingExpand,
    loadingTranslate,
    loadingSentiment,
    loadingKeyPoints,
    loadingFixGrammar,
    loadingCustomPrompt,
  };
}
