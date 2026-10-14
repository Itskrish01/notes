"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Extension, type Editor, type Range } from "@tiptap/core";
import { ReactRenderer } from "@tiptap/react";
import Suggestion, { type SuggestionKeyDownProps, type SuggestionProps } from "@tiptap/suggestion";
import {
  CodeSquare,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  Sigma,
  Sparkles,
  Type,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface SlashItem {
  title: string;
  hint: string;
  icon: typeof Type;
  keywords: string;
  run: (editor: Editor, range: Range) => void;
}

export function slashItems(handlers: { onAskAI: () => void; onMath: () => void }): SlashItem[] {
  return [
    { title: "Ask AI", hint: "Improve, summarize, translate…", icon: Sparkles, keywords: "ai assistant write", run: (e, r) => { e.chain().focus().deleteRange(r).run(); handlers.onAskAI(); } },
    { title: "Text", hint: "Plain paragraph", icon: Type, keywords: "paragraph p", run: (e, r) => e.chain().focus().deleteRange(r).setParagraph().run() },
    { title: "Heading 1", hint: "Big section heading", icon: Heading1, keywords: "h1 title", run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 1 }).run() },
    { title: "Heading 2", hint: "Medium section heading", icon: Heading2, keywords: "h2 subtitle", run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 2 }).run() },
    { title: "Heading 3", hint: "Small section heading", icon: Heading3, keywords: "h3", run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 3 }).run() },
    { title: "To-do list", hint: "Track tasks with checkboxes", icon: ListChecks, keywords: "todo task checkbox check", run: (e, r) => e.chain().focus().deleteRange(r).toggleTaskList().run() },
    { title: "Bulleted list", hint: "Simple bulleted list", icon: List, keywords: "ul bullet unordered", run: (e, r) => e.chain().focus().deleteRange(r).toggleBulletList().run() },
    { title: "Numbered list", hint: "List with numbering", icon: ListOrdered, keywords: "ol ordered number", run: (e, r) => e.chain().focus().deleteRange(r).toggleOrderedList().run() },
    { title: "Quote", hint: "Capture a quote", icon: Quote, keywords: "blockquote citation", run: (e, r) => e.chain().focus().deleteRange(r).toggleBlockquote().run() },
    { title: "Code", hint: "Code block with highlighting", icon: CodeSquare, keywords: "codeblock snippet pre", run: (e, r) => e.chain().focus().deleteRange(r).toggleCodeBlock().run() },
    { title: "Divider", hint: "Visually separate blocks", icon: Minus, keywords: "hr rule line separator", run: (e, r) => e.chain().focus().deleteRange(r).setHorizontalRule().run() },
    { title: "Equation", hint: "LaTeX math with KaTeX", icon: Sigma, keywords: "math latex formula katex", run: (e, r) => { e.chain().focus().deleteRange(r).run(); handlers.onMath(); } },
  ];
}

interface MenuHandle {
  onKeyDown: (props: SuggestionKeyDownProps) => boolean;
}

const SlashMenu = forwardRef<MenuHandle, SuggestionProps<SlashItem, SlashItem>>(function SlashMenu(props, ref) {
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => setIndex(0), [props.items]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (!props.items.length) return false;
      if (event.key === "ArrowDown") {
        setIndex((i) => (i + 1) % props.items.length);
        return true;
      }
      if (event.key === "ArrowUp") {
        setIndex((i) => (i - 1 + props.items.length) % props.items.length);
        return true;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        props.command(props.items[index]);
        return true;
      }
      return false;
    },
  }));

  return (
    <div
      ref={listRef}
      className="thin-scrollbar z-50 max-h-[320px] w-[280px] overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 text-ink shadow-float animate-in fade-in-0 zoom-in-95"
    >
      {props.items.length === 0 ? (
        <p className="px-2 py-2 text-sm text-muted">No results</p>
      ) : (
        <>
          <p className="px-2 pb-1 pt-1.5 text-caption font-medium text-muted">Blocks</p>
          {props.items.map((item, i) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                data-index={i}
                onMouseEnter={() => setIndex(i)}
                onClick={() => props.command(item)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors duration-100",
                  i === index && "bg-primary-tint"
                )}
              >
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-surface shadow-sm",
                    item.title === "Ask AI" && "border-transparent bg-primary-tint text-primary"
                  )}
                >
                  <Icon className="size-[18px]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">{item.title}</span>
                  <span className="block truncate text-caption text-muted">{item.hint}</span>
                </span>
              </button>
            );
          })}
        </>
      )}
    </div>
  );
});

/** Notion-style "/" command menu. */
export const SlashCommand = Extension.create<{ getItems: () => SlashItem[] }>({
  name: "slashCommand",

  addOptions() {
    return { getItems: () => [] };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion<SlashItem, SlashItem>({
        editor: this.editor,
        char: "/",
        allowSpaces: false,
        startOfLine: false,
        allowedPrefixes: [" ", " "],
        allow: ({ editor }) => !editor.isActive("codeBlock"),
        items: ({ query }) => {
          const q = query.toLowerCase();
          return this.options
            .getItems()
            .filter((i) => !q || i.title.toLowerCase().includes(q) || i.keywords.includes(q))
            .slice(0, 12);
        },
        command: ({ editor, range, props }) => props.run(editor, range),
        render: () => {
          let component: ReactRenderer<MenuHandle, SuggestionProps<SlashItem, SlashItem>> | null = null;
          let unmount: (() => void) | null = null;
          return {
            onStart: (props) => {
              component = new ReactRenderer(SlashMenu, { props, editor: props.editor });
              unmount = props.mount(component.element as HTMLElement);
            },
            onUpdate: (props) => component?.updateProps(props),
            onKeyDown: (props) => {
              if (props.event.key === "Escape") {
                unmount?.();
                unmount = null;
                return true;
              }
              return component?.ref?.onKeyDown(props) ?? false;
            },
            onExit: () => {
              unmount?.();
              component?.destroy();
              component = null;
              unmount = null;
            },
          };
        },
      }),
    ];
  },
});
