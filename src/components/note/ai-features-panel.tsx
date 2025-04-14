"use client";
import React, { useState } from "react";
import {
  Wand2,
  RefreshCw,
  Lightbulb,
  Languages,
  Check,
  Maximize,
  Minimize,
  Scroll,
  BarChart3,
  Sparkles,
  PlusIcon,
  MessageSquare,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AIGradientButton } from "./ai-gradient-button";
import { useAI } from "@/hooks/use-ai";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { BorderBeam } from "../magicui/border-beam";
import { ShineBorder } from "../magicui/shine-border";

interface AIFeaturesPanelProps {
  content: string;
  onContentUpdate: (newContent: string) => void;
  onTitleUpdate: (newTitle: string) => void;
  title: string;
  disabled?: boolean;
  isMobile?: boolean;
  generateTitle: (content: string) => Promise<string | null>;
  rephraseContent: (content: string) => Promise<string | null>;
  summarizeContent: (content: string) => Promise<string | null>;
  expandContent: (content: string) => Promise<string | null>;
  translateContent: (
    content: string,
    targetLanguage: string
  ) => Promise<string | null>;
  extractKeyPoints: (content: string) => Promise<string | null>;
  fixGrammarAndSpelling: (content: string) => Promise<string | null>;
  customPrompt: (content: string, userPrompt: string) => Promise<string | null>;
  loadingTitle: boolean;
  loadingRephrase: boolean;
  loadingSummarize: boolean;
  loadingExpand: boolean;
  loadingTranslate: boolean;
  loadingKeyPoints: boolean;
  loadingFixGrammar: boolean;
  loadingCustomPrompt: boolean;
}

const aiFeatureCategories = [
  {
    label: "Enhancement",
    slug: "enhancement",
    menuWidth: 400,
    menuHeight: 140,
  },
  {
    label: "Transformation",
    slug: "transformation",
    menuWidth: 400,
    menuHeight: 140,
  },
  { label: "Analysis", slug: "analysis", menuWidth: 400, menuHeight: 140 },
  { label: "Other", slug: "other", menuWidth: 400, menuHeight: 140 },
] as const;

const supportedLanguages = [
  { value: "spanish", label: "Spanish" },
  { value: "french", label: "French" },
  { value: "german", label: "German" },
  { value: "italian", label: "Italian" },
  { value: "portuguese", label: "Portuguese" },
  { value: "japanese", label: "Japanese" },
  { value: "chinese", label: "Chinese" },
  { value: "korean", label: "Korean" },
  { value: "russian", label: "Russian" },
  { value: "arabic", label: "Arabic" },
  { value: "hindi", label: "Hindi" },
  { value: "turkish", label: "Turkish" },
  { value: "dutch", label: "Dutch" },
  { value: "polish", label: "Polish" },
  { value: "romanian", label: "Romanian" },
  { value: "hungarian", label: "Hungarian" },
  { value: "czech", label: "Czech" },
  { value: "swedish", label: "Swedish" },
  { value: "norwegian", label: "Norwegian" },
  { value: "danish", label: "Danish" },
  { value: "finnish", label: "Finnish" },
  { value: "greek", label: "Greek" },
  { value: "bulgarian", label: "Bulgarian" },
  { value: "croatian", label: "Croatian" },
  { value: "english", label: "English" },
];

export function AIFeaturesPanel({
  content,
  onContentUpdate,
  onTitleUpdate,
  title,
  disabled = false,
  isMobile = false,
  generateTitle,
  rephraseContent,
  summarizeContent,
  expandContent,
  translateContent,
  extractKeyPoints,
  fixGrammarAndSpelling,
  customPrompt,
  loadingTitle,
  loadingRephrase,
  loadingSummarize,
  loadingExpand,
  loadingTranslate,
  loadingKeyPoints,
  loadingFixGrammar,
  loadingCustomPrompt,
}: AIFeaturesPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [subMenuSelected, setSubMenuSelected] = useState("enhancement");
  const [translationDialogOpen, setTranslationDialogOpen] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState("spanish");
  const [customPromptDialogOpen, setCustomPromptDialogOpen] = useState(false);
  const [userPrompt, setUserPrompt] = useState("");
  const [promptWordCount, setPromptWordCount] = useState(0);
  const [promptError, setPromptError] = useState("");

  const handleOpenSettings = () => {
    setIsOpen(!isOpen);
  };

  // Handle AI title generation
  const handleGenerateTitle = async () => {
    const generatedTitle = await generateTitle(content);
    if (generatedTitle) {
      onTitleUpdate(generatedTitle);
      toast.success("Title generated successfully");
      setIsOpen(false);
    }
  };

  // Handle AI content rephrasing
  const handleRephraseContent = async () => {
    const rephrasedContent = await rephraseContent(content);
    if (rephrasedContent) {
      onContentUpdate(rephrasedContent);
      toast.success("Content rephrased successfully");
      setIsOpen(false);
    }
  };

  // Handle content summarization
  const handleSummarizeContent = async () => {
    const summarizedContent = await summarizeContent(content);
    if (summarizedContent) {
      onContentUpdate(summarizedContent);
      toast.success("Content summarized successfully");
      setIsOpen(false);
    }
  };

  // Handle content expansion
  const handleExpandContent = async () => {
    const expandedContent = await expandContent(content);
    if (expandedContent) {
      onContentUpdate(expandedContent);
      toast.success("Content expanded successfully");
      setIsOpen(false);
    }
  };

  // Handle content translation
  const handleTranslateContent = async () => {
    const translatedContent = await translateContent(content, targetLanguage);
    if (translatedContent) {
      onContentUpdate(translatedContent);
      setTranslationDialogOpen(false);
      toast.success(`Content translated to ${targetLanguage}`);
      setIsOpen(false);
    }
  };

  // Handle key points extraction
  const handleExtractKeyPoints = async () => {
    const keyPoints = await extractKeyPoints(content);
    if (keyPoints) {
      onContentUpdate(`<h3>Key Points</h3>${keyPoints}<hr/>${content}`);
      toast.success("Key points extracted successfully");
      setIsOpen(false);
    }
  };

  // Handle grammar and spelling fixes
  const handleFixGrammarAndSpelling = async () => {
    const fixedContent = await fixGrammarAndSpelling(content);
    if (fixedContent) {
      onContentUpdate(fixedContent);
      toast.success("Grammar and spelling fixed");
      setIsOpen(false);
    }
  };

  // Handle custom prompt submission
  const handleCustomPrompt = async () => {
    if (!userPrompt.trim()) {
      setPromptError("Please enter a prompt");
      return;
    }

    // Count words in user prompt
    const wordCount = userPrompt.trim().split(/\s+/).length;
    if (wordCount > 50) {
      setPromptError("Custom prompts must be 50 words or less");
      return;
    }

    const processedContent = await customPrompt(content, userPrompt);
    if (processedContent) {
      onContentUpdate(processedContent);
      toast.success("Content processed successfully");
      setCustomPromptDialogOpen(false);
      setIsOpen(false);
      setUserPrompt("");
      setPromptWordCount(0);
      setPromptError("");
    }
  };

  // Handle user prompt input change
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
    }
  };

  return (
    <div className="relative mb-4 z-[40]">
      <motion.div
        animate={{
          height: isOpen
            ? aiFeatureCategories.find((item) => item.slug === subMenuSelected)
                ?.menuHeight
            : 52,
          width: isMobile
            ? "100%"
            : isOpen
            ? aiFeatureCategories.find((item) => item.slug === subMenuSelected)
                ?.menuWidth
            : 200,
        }}
        className={cn(
          "items-center justify-between overflow-hidden relative rounded-xl bg-card/80 p-2 text-foreground shadow-lg",
          !isOpen && "hover:bg-card"
        )}
        transition={{
          type: "spring",
          duration: 0.6,
        }}
      >
        <ShineBorder
          borderWidth={2}
          shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]}
        />
        <div className="h-full">
          <div
            className={cn(
              "flex h-full transform-gpu flex-col justify-between gap-2 transition-all duration-300"
            )}
          >
            <div
              className={cn(
                "group flex transform-gpu items-center justify-between gap-2 transition-all duration-300"
              )}
            >
              {isOpen ? (
                <NavigationMenu
                  setSubMenuSelected={setSubMenuSelected}
                  subMenuSelected={subMenuSelected}
                />
              ) : (
                <button
                  className={cn(
                    "flex transform-gpu gap-2 items-center text-nowrap p-2 font-medium text-muted-foreground text-sm transition-all group-hover:text-foreground"
                  )}
                  onClick={() => setIsOpen(true)}
                  type="button"
                >
                  <Sparkles className="h-4 w-4 mr-1 text-primary" />
                  AI Assistant
                </button>
              )}
              <button
                className="size-8 transform-gpu text-muted-foreground transition-colors duration-500 hover:text-foreground"
                onClick={() => handleOpenSettings()}
                type="button"
              >
                <PlusIcon
                  className={cn(
                    "transform-gpu transition-transform duration-300",
                    isOpen ? "rotate-45" : "rotate-0"
                  )}
                />
              </button>
            </div>

            {/* Enhancement Section */}
            {isOpen && subMenuSelected === "enhancement" && (
              <motion.div
                animate={{ opacity: 1, filter: "blur(0px)" }}
                className="flex flex-col justify-between gap-4 px-2 py-1"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 1.2, type: "spring" }}
              >
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-muted-foreground ml-1 mb-1">
                    Enhance your content
                  </div>
                  <div className="flex gap-2">
                    <AIGradientButton
                      loading={loadingRephrase}
                      onClick={handleRephraseContent}
                      label={isMobile ? "Rephrase" : "Rephrase Content"}
                      icon={<RefreshCw className="h-4 w-4" />}
                      disabled={!content || disabled}
                      size="sm"
                      gradient="blue-purple"
                    />
                    <AIGradientButton
                      loading={loadingFixGrammar}
                      onClick={handleFixGrammarAndSpelling}
                      label={isMobile ? "Fix" : "Fix Grammar"}
                      icon={<Check className="h-4 w-4" />}
                      disabled={!content || disabled}
                      size="sm"
                    />
                  </div>
                </div>
                <div className="flex justify-between mt-2">
                  <div className="ml-1 flex items-center gap-2">
                    <div className="size-2 rounded-full bg-primary" />
                    <p className="text-muted-foreground text-sm">AI Magic</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Transformation Section */}
            {isOpen && subMenuSelected === "transformation" && (
              <motion.div
                animate={{ opacity: 1, filter: "blur(0px)" }}
                className="flex flex-col justify-between gap-4 px-2 py-1"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 1.2, type: "spring" }}
              >
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-muted-foreground ml-1 mb-1">
                    Transform your content
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <AIGradientButton
                      loading={loadingExpand}
                      onClick={handleExpandContent}
                      label={isMobile ? "Expand" : "Expand Content"}
                      icon={<Maximize className="h-4 w-4" />}
                      disabled={!content || disabled}
                      size="sm"
                      gradient="green-blue"
                    />
                    <AIGradientButton
                      loading={loadingSummarize}
                      onClick={handleSummarizeContent}
                      label={isMobile ? "Summarize" : "Summarize"}
                      icon={<Minimize className="h-4 w-4" />}
                      disabled={!content || disabled}
                      size="sm"
                      gradient="green-blue"
                    />
                  </div>
                </div>
                <div className="flex justify-between mt-2">
                  <div className="ml-1 flex items-center gap-2">
                    <div className="size-2 rounded-full bg-primary" />
                    <p className="text-muted-foreground text-sm">AI Magic</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Analysis Section */}
            {isOpen && subMenuSelected === "analysis" && (
              <motion.div
                animate={{ opacity: 1, filter: "blur(0px)" }}
                className="flex flex-col justify-between gap-4 px-2 py-1"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 1.2, type: "spring" }}
              >
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-muted-foreground ml-1 mb-1">
                    Analyze your content
                  </div>
                  <div className="grid grid-cols-1 gap-3 w-full">
                    <AIGradientButton
                      loading={loadingKeyPoints}
                      onClick={handleExtractKeyPoints}
                      label={isMobile ? "Key Points" : "Extract Key Points"}
                      icon={<Lightbulb className="h-4 w-4" />}
                      disabled={!content || disabled}
                      size="sm"
                      gradient="pink-orange"
                      className="w-full"
                    />
                  </div>
                </div>
                <div className="flex justify-between mt-2">
                  <div className="ml-1 flex items-center gap-2">
                    <div className="size-2 rounded-full bg-primary" />
                    <p className="text-muted-foreground text-sm">AI Magic</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Other Section */}
            {isOpen && subMenuSelected === "other" && (
              <motion.div
                animate={{ opacity: 1, filter: "blur(0px)" }}
                className="flex flex-col justify-between gap-4 px-2 py-1"
                initial={{ opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 1.2, type: "spring" }}
              >
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-muted-foreground ml-1 mb-1">
                    Other AI features
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <AIGradientButton
                      loading={loadingTitle}
                      onClick={handleGenerateTitle}
                      label={isMobile ? "Title" : "Generate Title"}
                      icon={<Wand2 className="h-4 w-4" />}
                      disabled={!content || disabled}
                      size="sm"
                    />
                    <AIGradientButton
                      loading={loadingTranslate}
                      onClick={() => setTranslationDialogOpen(true)}
                      label={isMobile ? "Translate" : "Translate"}
                      icon={<Languages className="h-4 w-4" />}
                      disabled={!content || disabled}
                      size="sm"
                    />
                    <AIGradientButton
                      loading={loadingCustomPrompt}
                      onClick={() => setCustomPromptDialogOpen(true)}
                      label={isMobile ? "Custom" : "Custom Prompt"}
                      icon={<MessageSquare className="h-4 w-4" />}
                      disabled={!content || disabled}
                      size="sm"
                      gradient="pink-orange"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Translation Dialog */}
      <Dialog
        open={translationDialogOpen}
        onOpenChange={setTranslationDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Translate Content</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="language">Select Target Language</Label>
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger id="language">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent>
                  {supportedLanguages.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setTranslationDialogOpen(false)}
              >
                Cancel
              </Button>
              <AIGradientButton
                onClick={handleTranslateContent}
                label="Translate"
                loading={loadingTranslate}
                icon={<Languages className="h-4 w-4" />}
                disabled={!content || disabled}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
              <AIGradientButton
                onClick={handleCustomPrompt}
                label="Process"
                loading={loadingCustomPrompt}
                icon={<MessageSquare className="h-4 w-4" />}
                disabled={
                  !content ||
                  disabled ||
                  promptWordCount > 50 ||
                  !userPrompt.trim()
                }
                gradient="pink-orange"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NavigationMenu({
  setSubMenuSelected,
  subMenuSelected,
}: Readonly<{
  setSubMenuSelected: (slug: string) => void;
  subMenuSelected: string;
}>) {
  return (
    <nav className="flex flex-row">
      {aiFeatureCategories.map((button) => (
        <button
          className={cn(
            "relative inline-flex w-fit transform-gpu whitespace-nowrap rounded-md px-2 py-1 font-medium text-muted-foreground text-sm transition-colors duration-300 hover:text-foreground",
            subMenuSelected === button.slug && "text-foreground"
          )}
          key={button.label}
          onClick={() => setSubMenuSelected(button.slug)}
          type="button"
        >
          <p className="z-20">{button.label}</p>
          <AnimatePresence>
            {subMenuSelected === button.slug && (
              <motion.div
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-0 right-0 bottom-0 left-0 z-10 rounded-md bg-muted"
                exit={{ opacity: 0, scale: 0.9 }}
                initial={{ opacity: 0, scale: 0.95 }}
                layout={true}
                layoutId="focused-element"
                transition={{ duration: 0.3, ease: "easeInOut" }}
              />
            )}
          </AnimatePresence>
        </button>
      ))}
    </nav>
  );
}
