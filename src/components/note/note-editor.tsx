"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Check,
  Plus,
  Tag as TagIcon,
  X,
  Save,
  Sparkles,
  Info,
  Wand2,
  RefreshCw,
  HelpCircle,
  Lightbulb,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNotes } from "@/hooks/use-notes";
import { useTags } from "@/hooks/use-tags";
import { useAI } from "@/hooks/use-ai";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AIGradientButton } from "./ai-gradient-button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { AIFeaturesPanel } from "./ai-features-panel";
import { BackgroundGradient } from "../ui/background-gradient";
import { motion } from "motion/react";
import { ShineBorder } from "../magicui/shine-border";
import { PlusIcon } from "lucide-react";

interface NoteEditorProps {
  noteId?: string;
  isCreating?: boolean;
  onCancel?: () => void;
  serverCreateNote?: (data: {
    title: string;
    content: string;
    tagIds?: string[];
  }) => Promise<any>;
  serverUpdateNote?: (
    id: string,
    data: { title: string; content: string; tagIds?: string[] }
  ) => Promise<any>;
  initialNote?: {
    id: string;
    title: string;
    content: string;
    tags: Array<{ id: string; name: string }>;
    createdAt: string;
    updatedAt: string;
    isFavorite: boolean;
    isArchived: boolean;
  };
}

interface Tag {
  id: string;
  name: string;
  count: number;
}

export function NoteEditor({
  noteId,
  isCreating = false,
  onCancel,
  serverCreateNote,
  serverUpdateNote,
  initialNote,
}: NoteEditorProps) {
  const [title, setTitle] = useState(initialNote?.title ?? "");
  const [content, setContent] = useState(initialNote?.content ?? "");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    initialNote?.tags.map((tag) => tag.id) ?? []
  );
  const [saving, setSaving] = useState(false);
  const [tagDialogOpen, setTagDialogOpen] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [promptWordCount, setPromptWordCount] = useState(0);
  const [promptError, setPromptError] = useState("");

  const [isMobile, setIsMobile] = useState(false);
  const [showTips, setShowTips] = useState(true);

  const router = useRouter();
  const { createNote, updateNote } = useNotes();
  const { tags, createTag } = useTags();

  const {
    generateTitle,
    rephraseContent,
    summarizeContent,
    expandContent,
    translateContent,
    extractKeyPoints,
    fixGrammarAndSpelling,
    processCustomPrompt,
    loadingTitle,
    loadingRephrase,
    loadingSummarize,
    loadingExpand,
    loadingTranslate,
    loadingKeyPoints,
    loadingFixGrammar,
    loadingCustomPrompt,
  } = useAI();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const checkScreenSize = () => {
        setIsMobile(window.innerWidth < 768);
      };

      checkScreenSize();

      window.addEventListener("resize", checkScreenSize);

      return () => window.removeEventListener("resize", checkScreenSize);
    }
  }, []);

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      toast.error("Title cannot be empty");
      return;
    }

    setSaving(true);

    try {
      if (isCreating) {
        if (serverCreateNote) {
          // Use server action if provided
          const newNote = await serverCreateNote({
            title,
            content,
            tagIds: selectedTagIds,
          });

          if (newNote) {
            router.push(`/dashboard/notes/${newNote.id}`);
            toast.success("Note created successfully");
          }
        } else {
          // Fall back to client-side function
          const newNote = await createNote({
            title,
            content,
            tagIds: selectedTagIds,
          });

          if (newNote) {
            router.push(`/dashboard/notes/${newNote.id}`);
            toast.success("Note created successfully");
          }
        }
      } else if (noteId) {
        if (serverUpdateNote) {
          // Use server action if provided
          await serverUpdateNote(noteId, {
            title,
            content,
            tagIds: selectedTagIds,
          });
          router.push(`/dashboard/notes/${noteId}`);
          toast.success("Note updated successfully");
        } else {
          // Fall back to client-side function
          await updateNote(noteId, {
            title,
            content,
            tagIds: selectedTagIds,
          });
          router.push(`/dashboard/notes/${noteId}`);
          toast.success("Note updated successfully");
        }
      }
    } finally {
      setSaving(false);
    }
  }, [
    title,
    content,
    selectedTagIds,
    isCreating,
    noteId,
    createNote,
    updateNote,
    router,
    serverCreateNote,
    serverUpdateNote,
  ]);

  const handleTagSelect = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;

    const tag = await createTag(newTagName.trim());
    if (tag) {
      setSelectedTagIds((prev) => [...prev, tag.id]);
      setNewTagName("");
      setTagDialogOpen(false);
    }
  };

  const handleCancel = () => {
    if (isCreating) {
      router.push("/dashboard");
    } else if (noteId) {
      router.push(`/dashboard/notes/${noteId}`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && newTagName.trim()) {
      handleCreateTag();
    }
  };

  const handleCustomPromptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setCustomPrompt(text);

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

  const handleCustomPromptSubmit = async () => {
    if (!customPrompt.trim()) {
      setPromptError("Please enter a prompt");
      return;
    }

    if (promptWordCount > 50) {
      setPromptError("Custom prompts must be 50 words or less");
      return;
    }

    const processedContent = await processCustomPrompt(content, customPrompt);
    if (processedContent) {
      setContent(processedContent);
      toast.success("Content processed successfully");
      setCustomPrompt("");
      setPromptWordCount(0);
    }
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-120px)]">
      <TooltipProvider>
        <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
          <div className="w-full px-2 sm:px-6 pt-4 sm:pt-6 pb-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                className="self-start flex items-center gap-1.5 text-muted-foreground hover:text-foreground group"
              >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>Back</span>
              </Button>

              <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
                {initialNote && !isCreating && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="hidden sm:flex items-center text-xs text-muted-foreground mr-2">
                        <Info className="h-3.5 w-3.5 mr-1 opacity-70" />
                        <span>
                          Last edited:{" "}
                          {format(
                            new Date(initialNote.updatedAt),
                            "MMM d, yyyy"
                          )}
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>
                        Created on{" "}
                        {format(new Date(initialNote.createdAt), "MMM d, yyyy")}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                )}

                <Dialog open={tagDialogOpen} onOpenChange={setTagDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-1.5 border-dashed"
                    >
                      <TagIcon className="h-4 w-4" />
                      <span className="sm:inline">Tags</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Manage Tags</DialogTitle>
                    </DialogHeader>
                    <div className="mt-4 space-y-4">
                      <div className="flex gap-2">
                        <Input
                          type="text"
                          value={newTagName}
                          onChange={(e) => setNewTagName(e.target.value)}
                          placeholder="New tag name"
                          className="flex-1"
                          onKeyDown={handleKeyPress}
                        />
                        <Button size="sm" onClick={handleCreateTag}>
                          <Plus className="h-4 w-4 mr-1" /> Add
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto no-scrollbar">
                        {tags.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                            <TagIcon className="h-8 w-8 mb-2 opacity-50" />
                            <p className="text-sm">No tags available</p>
                            <p className="text-xs">
                              Create your first tag above
                            </p>
                          </div>
                        ) : (
                          tags.map((tag) => (
                            <div
                              key={tag.id}
                              className="flex items-center justify-between rounded-md p-2 hover:bg-secondary"
                            >
                              <span>{tag.name}</span>
                              <Button
                                variant={
                                  selectedTagIds.includes(tag.id)
                                    ? "default"
                                    : "outline"
                                }
                                size="sm"
                                onClick={() => handleTagSelect(tag.id)}
                              >
                                {selectedTagIds.includes(tag.id) ? (
                                  <>
                                    <Check className="h-4 w-4 mr-1" /> Selected
                                  </>
                                ) : (
                                  "Select"
                                )}
                              </Button>
                            </div>
                          ))
                        )}
                      </div>
                      <div className="flex justify-end mt-4">
                        <DialogClose asChild>
                          <Button variant="outline">Done</Button>
                        </DialogClose>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                {/* AI Features Dropdown Button */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="h-4 w-4" />
                      <span className="hidden sm:inline">
                        {saving ? "Saving..." : "Save Note"}
                      </span>
                      <span className="sm:hidden">Save</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Save your changes</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            <div className="mb-1">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isCreating ? "Untitled Note" : "Note title"}
                className="!text-xl sm:!text-3xl font-bold border-none px-3 h-auto focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>

            {selectedTagIds.length > 0 && (
              <div className="flex flex-wrap gap-1 sm:gap-2 mb-2 sm:mb-4 mt-2">
                {selectedTagIds.map((tagId) => {
                  const tag = tags.find((t) => t.id === tagId);
                  if (!tag) return null;

                  return (
                    <Badge
                      key={tagId}
                      variant="outline"
                      className="flex items-center gap-1 pl-2 sm:pl-3 py-0.5 text-xs bg-secondary/50 hover:bg-secondary transition-colors"
                    >
                      {tag.name}
                      <button
                        onClick={() => handleTagSelect(tagId)}
                        className="text-muted-foreground hover:text-foreground ml-1 rounded-full hover:bg-muted p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>
          <div className="border-b border-t bg-card/30" />
        </div>

        <div className="flex-1 overflow-auto no-scrollbar">
          <div className="max-w-5xl mx-auto px-2 py-4">
            {showTips && isCreating && (
              <div className="mb-6 rounded-lg bg-secondary/40 border border-secondary p-4 relative">
                <button
                  onClick={() => setShowTips(false)}
                  className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="flex gap-2 items-start">
                  <Lightbulb className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-sm mb-1">Quick Tips</h3>
                    <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                      <li>
                        Use <strong>AI generation</strong> to create titles from
                        your content
                      </li>
                      <li>
                        Click <strong>Show AI Features</strong> below to access
                        powerful AI tools
                      </li>
                      <li>
                        Organize with <strong>tags</strong> to easily find
                        related notes
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div
              className={cn(
                "flex flex-col md:flex-row gap-4",
                isMobile ? "space-y-4" : ""
              )}
            >
              {/* AI Features Panel */}
              <AIFeaturesPanel
                content={content}
                onContentUpdate={setContent}
                onTitleUpdate={setTitle}
                title={title}
                disabled={saving}
                isMobile={isMobile}
                generateTitle={generateTitle}
                rephraseContent={rephraseContent}
                summarizeContent={summarizeContent}
                expandContent={expandContent}
                translateContent={translateContent}
                extractKeyPoints={extractKeyPoints}
                fixGrammarAndSpelling={fixGrammarAndSpelling}
                customPrompt={processCustomPrompt}
                loadingTitle={loadingTitle}
                loadingRephrase={loadingRephrase}
                loadingSummarize={loadingSummarize}
                loadingExpand={loadingExpand}
                loadingTranslate={loadingTranslate}
                loadingKeyPoints={loadingKeyPoints}
                loadingFixGrammar={loadingFixGrammar}
                loadingCustomPrompt={loadingCustomPrompt}
              />

              {/* Custom Prompt Panel */}
              <div className="relative mb-4 z-[40]">
                <motion.div
                  animate={{
                    height: customPrompt ? 120 : 52,
                    width: isMobile ? "100%" : "100%",
                  }}
                  className={cn(
                    "items-center justify-between overflow-hidden relative rounded-xl bg-card/80 p-2 text-foreground shadow-lg",
                    !customPrompt && "hover:bg-card"
                  )}
                  transition={{
                    type: "spring",
                    duration: 0.6,
                  }}
                >
                  <ShineBorder
                    borderWidth={2}
                    shineColor={["#FF9A8B", "#FF6A88", "#FF99AC"]}
                  />
                  <div className="h-full">
                    <div className="flex h-full transform-gpu flex-col justify-between gap-2 transition-all duration-300">
                      <div className="group flex transform-gpu items-center justify-between gap-2 transition-all duration-300">
                        {customPrompt ? (
                          <div className="flex transform-gpu gap-2 items-center text-nowrap p-2 font-medium text-foreground text-sm transition-all">
                            <MessageSquare className="h-4 w-4 mr-1 text-primary" />
                            Custom AI Prompt
                            <span
                              className={`ml-2 text-xs ${
                                promptWordCount > 50
                                  ? "text-red-500"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {promptWordCount}/50 words
                            </span>
                            {promptError && (
                              <span className="text-xs text-red-500 ml-2">
                                {promptError}
                              </span>
                            )}
                          </div>
                        ) : (
                          <button
                            className={cn(
                              "flex transform-gpu gap-2 items-center text-nowrap p-2 font-medium text-muted-foreground text-sm transition-all group-hover:text-foreground"
                            )}
                            onClick={() => setCustomPrompt(" ")}
                            type="button"
                          >
                            <MessageSquare className="h-4 w-4 mr-1 text-primary" />
                            Custom AI Prompt
                          </button>
                        )}
                        <button
                          className="size-8 transform-gpu text-muted-foreground transition-colors duration-500 hover:text-foreground"
                          onClick={() => {
                            if (customPrompt) {
                              setCustomPrompt("");
                              setPromptWordCount(0);
                              setPromptError("");
                            } else {
                              setCustomPrompt(" ");
                            }
                          }}
                          type="button"
                        >
                          <PlusIcon
                            className={cn(
                              "transform-gpu transition-transform duration-300",
                              customPrompt ? "rotate-45" : "rotate-0"
                            )}
                          />
                        </button>
                      </div>

                      {customPrompt && (
                        <motion.div
                          animate={{ opacity: 1, filter: "blur(0px)" }}
                          className="flex flex-col gap-4 px-2 py-1"
                          initial={{ opacity: 0, filter: "blur(4px)" }}
                          transition={{ duration: 1.2, type: "spring" }}
                        >
                          <div className="flex gap-3">
                            <div className="relative flex-grow">
                              <input
                                type="text"
                                placeholder="Enter your custom prompt (50 words max)..."
                                value={
                                  customPrompt.trim() === "" ? "" : customPrompt
                                }
                                onChange={handleCustomPromptChange}
                                className={`w-full h-10 px-3 text-sm rounded-md border ${
                                  promptError
                                    ? "border-red-500"
                                    : "border-input"
                                } bg-background`}
                              />
                            </div>
                            <Button
                              size="sm"
                              onClick={handleCustomPromptSubmit}
                              disabled={
                                saving ||
                                promptWordCount > 50 ||
                                !customPrompt.trim() ||
                                loadingCustomPrompt
                              }
                              className="h-10 bg-gradient-to-r from-pink-500 to-orange-500 text-white border-0"
                            >
                              {loadingCustomPrompt ? (
                                <>
                                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                </>
                              ) : (
                                <>
                                  <Sparkles className="h-3.5 w-3.5" />
                                </>
                              )}
                            </Button>
                          </div>
                          <div className="flex justify-between mt-1">
                            <div className="ml-1 flex items-center gap-2">
                              <div className="size-2 rounded-full bg-primary" />
                              <p className="text-muted-foreground text-sm">
                                AI Magic
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            <BackgroundGradient
              shouldAnimate={
                loadingTitle ||
                loadingRephrase ||
                loadingSummarize ||
                loadingExpand ||
                loadingTranslate ||
                loadingKeyPoints ||
                loadingFixGrammar ||
                loadingCustomPrompt
              }
            >
              
              <div
                className={cn(
                  "bg-card rounded-3xl border shadow-sm overflow-hidden transition-all duration-200",
                  isCreating && "relative"
                )}
              >
                <TiptapEditor
                  content={content}
                  onChange={setContent}
                  title={title}
                  onTitleChange={setTitle}
                  onSave={handleSave}
                  saving={saving}
                  autofocus={isCreating}
                />

                {isCreating && content.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
                    <div className="text-center">
                      <Sparkles className="h-12 w-12 mx-auto mb-4" />
                      <p className="text-xl font-medium">
                        Start writing your thoughts...
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </BackgroundGradient>

            {/* Help section at the bottom */}
            <div className="mt-8 mb-4 pt-6 border-t text-center">
              <div className="flex justify-center items-center gap-2 text-xs text-muted-foreground">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>
                  Need help? Try using the AI features panel to enhance your
                  notes.
                </span>
              </div>
            </div>
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
}
