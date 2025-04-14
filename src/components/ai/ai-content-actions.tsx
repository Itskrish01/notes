"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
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
  MessageSquare,
} from "lucide-react";
import { useAIFeatures } from "@/hooks/use-ai-features";
import { TokenLimitWarning } from "./token-limit-warning";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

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
  const [customPromptDialogOpen, setCustomPromptDialogOpen] = useState(false);
  const [userPrompt, setUserPrompt] = useState("");
  const [promptWordCount, setPromptWordCount] = useState(0);
  const [promptError, setPromptError] = useState("");

  const handleProcessContent = async (action: string) => {
    await processContent(action, content);
  };

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setUserPrompt(text);

    // Count words
    const words = text
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0);
    setPromptWordCount(words.length);

    // Reset error if input is valid
    if (words.length <= 50 && text.trim()) {
      setPromptError("");
    } else if (words.length > 50) {
      setPromptError("Custom prompts must be 50 words or less");
    }
  };

  const handleCustomPrompt = async () => {
    if (!userPrompt.trim()) {
      setPromptError("Please enter a prompt");
      return;
    }

    if (promptWordCount > 50) {
      setPromptError("Custom prompts must be 50 words or less");
      return;
    }

    await processContent("customPrompt", content, { userPrompt });
    setCustomPromptDialogOpen(false);
    setUserPrompt("");
    setPromptWordCount(0);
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
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => setCustomPromptDialogOpen(true)}
            className="flex items-center gap-2"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Custom Prompt</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Token limit warning dialog */}
      <TokenLimitWarning {...tokenLimitWarningProps} />

      {/* Custom Prompt Dialog */}
      <Dialog
        open={customPromptDialogOpen}
        onOpenChange={setCustomPromptDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Custom AI Prompt</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="custom-prompt">
                Enter your prompt (50 words max)
              </Label>
              <textarea
                id="custom-prompt"
                className={`w-full h-24 p-2 rounded-md border ${
                  promptError ? "border-red-500" : "border-input"
                }`}
                placeholder="e.g., Rewrite this as a formal business email..."
                value={userPrompt}
                onChange={handlePromptChange}
              />
              <div className="flex justify-between">
                <span
                  className={`text-sm ${
                    promptWordCount > 50
                      ? "text-red-500"
                      : "text-muted-foreground"
                  }`}
                >
                  {promptWordCount}/50 words
                </span>
                {promptError && (
                  <span className="text-sm text-red-500">{promptError}</span>
                )}
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCustomPromptDialogOpen(false);
                  setUserPrompt("");
                  setPromptWordCount(0);
                  setPromptError("");
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCustomPrompt}
                disabled={
                  isLoading || promptWordCount > 50 || !userPrompt.trim()
                }
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Process
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
