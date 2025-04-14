"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { TokenLimitWarning } from "@/components/ai/token-limit-warning";

interface UseAIFeaturesOptions {
  onSuccess?: (result: string) => void;
  onError?: (error: string) => void;
}

export function useAIFeatures(options?: UseAIFeaturesOptions) {
  const [isLoading, setIsLoading] = useState(false);
  const [showTokenLimitWarning, setShowTokenLimitWarning] = useState(false);
  const [tokenUsage, setTokenUsage] = useState({
    currentUsage: 0,
    limit: 1000000,
  });
  const router = useRouter();

  const processContent = async (
    action: string,
    content: string,
    additionalParams = {}
  ) => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          content,
          ...additionalParams,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();

        // Handle token limit error
        if (
          response.status === 403 &&
          errorData.error?.includes("Token limit")
        ) {
          setTokenUsage({
            currentUsage: errorData.currentUsage || 0,
            limit: errorData.limit || 1000000,
          });
          setShowTokenLimitWarning(true);
          setIsLoading(false);
          return;
        }

        throw new Error(errorData.message || "Failed to process content");
      }

      const data = await response.json();

      if (options?.onSuccess) {
        options.onSuccess(data.result);
      }

      router.refresh(); // Refresh to update the token usage in the sidebar
      return data.result;
    } catch (error) {
      console.error("[AI_PROCESSING_ERROR]", error);
      const errorMessage =
        error instanceof Error ? error.message : "Something went wrong";
      toast.error(errorMessage);

      if (options?.onError) {
        options.onError(errorMessage);
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const closeTokenLimitWarning = () => {
    setShowTokenLimitWarning(false);
  };

  return {
    isLoading,
    processContent,
    tokenLimitWarningProps: {
      isOpen: showTokenLimitWarning,
      onClose: closeTokenLimitWarning,
      usage: tokenUsage,
    },
  };
}
