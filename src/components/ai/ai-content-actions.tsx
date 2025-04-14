"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sparkles,
  Loader2,
  MoreVertical,
  RefreshCw,
  BookOpen,
  Languages,
  SpellCheck,
  ListChecks,
  BarChart2,
} from "lucide-react";
import { useAIFeatures } from "@/hooks/use-ai-features";
import { TokenLimitWarning } from "./token-limit-warning";

interface AIContentActionsProps {
  content: string;
  onProcessed: (newContent: string) => void;
  disabled?: boolean;
}

export function AIContentActions({
  content,
  onProcessed,
  disabled = false,
}: AIContentActionsProps) {
  const { isLoading, processContent, tokenLimitWarningProps } = useAIFeatures({
    onSuccess: (result) => {
      onProcessed(result);
    },
  });

  const handleProcessContent = async (action: string) => {
    await processContent(action, content);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled={disabled || isLoading}>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 flex items-center justify-center"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span className="sr-only">AI Actions</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => handleProcessContent("rephraseContent")}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Rephrase Content</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleProcessContent("summarizeContent")}
            className="flex items-center gap-2"
          >
            <BookOpen className="h-4 w-4" />
            <span>Summarize</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleProcessContent("expandContent")}
            className="flex items-center gap-2"
          >
            <BookOpen className="h-4 w-4" />
            <span>Expand</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleProcessContent("fixGrammarAndSpelling")}
            className="flex items-center gap-2"
          >
            <SpellCheck className="h-4 w-4" />
            <span>Fix Grammar & Spelling</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleProcessContent("extractKeyPoints")}
            className="flex items-center gap-2"
          >
            <ListChecks className="h-4 w-4" />
            <span>Extract Key Points</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleProcessContent("analyzeSentiment")}
            className="flex items-center gap-2"
          >
            <BarChart2 className="h-4 w-4" />
            <span>Analyze Sentiment</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Token limit warning dialog */}
      <TokenLimitWarning {...tokenLimitWarningProps} />
    </>
  );
}
