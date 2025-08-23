"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThumbsUp, ThumbsDown, ArrowLeft, User } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import Image from "next/image";
import katex from "katex";
import "katex/dist/katex.min.css";
import HighlightedContent from "@/components/common/highlighted-content";

interface PublicNoteViewProps {
  note: {
    id: string;
    title: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
    tags: Array<{ id: string; name: string }>;
    user: {
      name: string | null;
      image: string | null;
    };
  };
  initialLikes?: number;
  initialDislikes?: number;
}

export function PublicNoteView({
  note,
  initialLikes = 0,
  initialDislikes = 0,
}: PublicNoteViewProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [userAction, setUserAction] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [processedContent, setProcessedContent] = useState("");

  // Process note content with KaTeX
  useEffect(() => {
    try {
      // Process code blocks -> <pre><code class="language-xyz">
      let content = note.content
        .replace(
          /```(\w*)\n/g,
          '<pre class="language-$1"><code class="language-$1">'
        )
        .replace(/```/g, "</code></pre>");

      // Process math blocks with KaTeX
      content = content.replace(/\$\$([\s\S]*?)\$\$/g, (match, formula) => {
        try {
          return `<div class="math-block">${katex.renderToString(
            formula.trim(),
            {
              displayMode: true,
              throwOnError: false,
            }
          )}</div>`;
        } catch (error) {
          console.error("KaTeX block error:", error);
          return `<div class="math-block-error">Math rendering error: ${
            (error as Error).message
          }</div>`;
        }
      });

      // Process inline math with KaTeX
      content = content.replace(/\$(.*?)\$/g, (match, formula) => {
        try {
          return katex.renderToString(formula.trim(), {
            displayMode: false,
            throwOnError: false,
          });
        } catch (error) {
          console.error("KaTeX inline error:", error);
          return `<span class="math-inline-error">Math error: ${
            (error as Error).message
          }</span>`;
        }
      });

      setProcessedContent(content);
    } catch (error) {
      console.error("Content processing error:", error);
      setProcessedContent(note.content);
    }
  }, [note.content]);

  // Fetch user's interaction status
  useEffect(() => {
    async function fetchUserInteraction() {
      try {
        const response = await fetch(`/api/notes/${note.id}/interact`);
        if (response.ok) {
          const data = await response.json();
          setUserAction(data.currentUserAction);
        }
      } catch (error) {
        console.error("Error fetching interactions:", error);
      }
    }

    fetchUserInteraction();
  }, [note.id]);

  // Handle like/dislike actions
  const handleInteraction = async (action: "like" | "dislike") => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      const response = await fetch(`/api/notes/${note.id}/interact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action }),
      });

      if (response.ok) {
        const data = await response.json();
        setLikes(data.likes);
        setDislikes(data.dislikes);
        setUserAction(data.currentUserAction);
      }
    } catch (error) {
      console.error("Error handling interaction:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header with navigation */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/" className="md:block hidden">
          <Button variant="ghost" className="group transition-colors">
            <ArrowLeft className="h-4 w-4 group-hover:text-primary transition-colors" />
            <span>Back to Home</span>
          </Button>
        </Link>

        {/* Author info */}
        <div className="flex items-center ml-auto gap-2">
          {note.user.image ? (
            <Image
              src={note.user.image}
              alt={note.user.name || "Author"}
              width={32}
              height={32}
              className="rounded-full"
            />
          ) : (
            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-muted-foreground" />
            </div>
          )}
          <span className="text-sm text-muted-foreground">
            {note.user.name || "Anonymous"}
          </span>
        </div>
      </div>

      {/* Content container */}
      <div className="space-y-6">
        {/* Title with subtle underline */}
        <div className="relative">
          <h1 className="text-3xl font-bold tracking-tight break-words pb-2">
            {note.title}
          </h1>
          <div className="absolute bottom-0 left-0 w-24 h-0.5 bg-gradient-to-r from-primary/30 to-transparent"></div>
        </div>

        {/* Metadata with improved layout */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <div className="h-1.5 w-1.5 rounded-full bg-primary/40"></div>
            <span>Created {formatDate(note.createdAt)}</span>
          </div>
          {note.updatedAt && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-primary/40"></div>
              <span>Updated {formatDate(note.updatedAt)}</span>
            </div>
          )}
        </div>

        {/* Tags with improved styling */}
        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {note.tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                className="bg-primary/5 hover:bg-primary/10 transition-colors border-primary/20 font-medium"
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Enhanced content styling */}
        <div
          className="prose dark:prose-invert max-w-none prose-sm sm:prose-base overflow-x-auto
          prose-headings:font-bold 
          prose-headings:tracking-tight
          prose-headings:text-foreground
          prose-p:text-muted-foreground
          prose-p:leading-relaxed
          prose-a:text-primary
          prose-a:no-underline
          prose-a:font-medium
          hover:prose-a:underline
          prose-img:rounded-md
          prose-img:shadow-sm
          prose-code:text-primary/80
          prose-pre:bg-muted
          prose-pre:border
          prose-pre:border-border
          prose-pre:rounded-md
          prose-blockquote:border-l-primary/30
          prose-blockquote:not-italic
          prose-blockquote:text-muted-foreground
          prose-strong:text-foreground
          prose-strong:font-semibold"
        >
          <HighlightedContent html={processedContent} />
        </div>

        {/* Like/Dislike buttons */}
        <div className="flex items-center gap-4 pt-4 border-t">
          <Button
            variant={userAction === "like" ? "default" : "outline"}
            size="sm"
            onClick={() => handleInteraction("like")}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <ThumbsUp className="h-4 w-4" />
            <span>{likes}</span>
          </Button>
          <Button
            variant={userAction === "dislike" ? "default" : "outline"}
            size="sm"
            onClick={() => handleInteraction("dislike")}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <ThumbsDown className="h-4 w-4" />
            <span>{dislikes}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
