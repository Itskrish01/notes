"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder, CharacterCount } from "@tiptap/extensions";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Highlight from "@tiptap/extension-highlight";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Mathematics, { migrateMathStrings } from "@tiptap/extension-mathematics";
import { common, createLowlight } from "lowlight";
import katex from "katex";
import {
  Bold,
  Code,
  CodeSquare,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Sigma,
  Sparkles,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { cn, isMac } from "@/lib/utils";

const lowlight = createLowlight(common);

type MathEdit = { kind: "inline" | "block"; pos?: number; latex: string } | null;

export function useRichEditor({
  initialContent,
  onChange,
  placeholder = "Start writing, or press ⌘J to ask AI…",
  autofocus,
  editable = true,
}: {
  initialContent: string;
  onChange?: (editor: Editor) => void;
  placeholder?: string;
  autofocus?: boolean;
  editable?: boolean;
}) {
  const [mathEdit, setMathEdit] = useState<MathEdit>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable,
    autofocus: autofocus ? "end" : false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: !editable,
          autolink: true,
          defaultProtocol: "https",
          HTMLAttributes: { rel: "noopener noreferrer nofollow", target: "_blank" },
        },
      }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      TaskList,
      TaskItem.configure({ nested: true }),
      Highlight,
      CodeBlockLowlight.configure({ lowlight, defaultLanguage: "plaintext" }),
      Mathematics.configure({
        katexOptions: { throwOnError: false },
        inlineOptions: {
          onClick: (node, pos) => editable && setMathEdit({ kind: "inline", pos, latex: node.attrs.latex }),
        },
        blockOptions: {
          onClick: (node, pos) => editable && setMathEdit({ kind: "block", pos, latex: node.attrs.latex }),
        },
      }),
    ],
    content: stripFences(initialContent),
    editorProps: {
      attributes: {
        class: "note-prose min-h-[50vh] pb-40 focus:outline-none",
        spellcheck: "true",
      },
    },
    onCreate: ({ editor }) => {
      // Upgrade legacy $…$ strings from older notes into real math nodes.
      if (/\$[^$\n]+\$/.test(initialContent)) migrateMathStrings(editor);
    },
    onUpdate: ({ editor }) => onChange?.(editor),
  });

  return { editor, mathEdit, setMathEdit };
}

function stripFences(html: string) {
  return html.replace(/```(\w+)?\n?|```/g, "");
}

/* ------------------------------------------------------------------ */
/*  Toolbar                                                            */
/* ------------------------------------------------------------------ */

function ToolButton({
  label,
  shortcut,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip content={label} shortcut={shortcut}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClick}
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-[10px] transition-colors disabled:opacity-30 [&_svg]:size-[18px]",
          active ? "bg-ink text-canvas" : "text-ink hover:bg-sunken"
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}

const Divider = () => <span className="mx-1 h-6 w-[2px] shrink-0 rounded-full bg-stone" />;

export function EditorToolbar({
  editor,
  onMath,
  onLink,
  className,
}: {
  editor: Editor;
  onMath: () => void;
  onLink: () => void;
  className?: string;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      highlight: e.isActive("highlight"),
      code: e.isActive("code"),
      h1: e.isActive("heading", { level: 1 }),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      task: e.isActive("taskList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const mod = isMac() ? "⌘" : "Ctrl+";
  const c = () => editor.chain().focus();

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className={cn(
        "no-scrollbar flex items-center gap-0.5 overflow-x-auto rounded-full border-2 border-line bg-surface px-2 py-1.5",
        className
      )}
    >
      <ToolButton label="Undo" shortcut={`${mod}Z`} disabled={!s.canUndo} onClick={() => c().undo().run()}>
        <Undo2 />
      </ToolButton>
      <ToolButton label="Redo" shortcut={`${mod}⇧Z`} disabled={!s.canRedo} onClick={() => c().redo().run()}>
        <Redo2 />
      </ToolButton>
      <Divider />
      <ToolButton label="Heading 1" active={s.h1} onClick={() => c().toggleHeading({ level: 1 }).run()}>
        <Heading1 />
      </ToolButton>
      <ToolButton label="Heading 2" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>
        <Heading2 />
      </ToolButton>
      <ToolButton label="Heading 3" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>
        <Heading3 />
      </ToolButton>
      <Divider />
      <ToolButton label="Bold" shortcut={`${mod}B`} active={s.bold} onClick={() => c().toggleBold().run()}>
        <Bold />
      </ToolButton>
      <ToolButton label="Italic" shortcut={`${mod}I`} active={s.italic} onClick={() => c().toggleItalic().run()}>
        <Italic />
      </ToolButton>
      <ToolButton label="Underline" shortcut={`${mod}U`} active={s.underline} onClick={() => c().toggleUnderline().run()}>
        <UnderlineIcon />
      </ToolButton>
      <ToolButton label="Strikethrough" active={s.strike} onClick={() => c().toggleStrike().run()}>
        <Strikethrough />
      </ToolButton>
      <ToolButton label="Highlight" active={s.highlight} onClick={() => c().toggleHighlight().run()}>
        <Highlighter />
      </ToolButton>
      <ToolButton label="Inline code" active={s.code} onClick={() => c().toggleCode().run()}>
        <Code />
      </ToolButton>
      <Divider />
      <ToolButton label="Bullet list" active={s.bullet} onClick={() => c().toggleBulletList().run()}>
        <List />
      </ToolButton>
      <ToolButton label="Numbered list" active={s.ordered} onClick={() => c().toggleOrderedList().run()}>
        <ListOrdered />
      </ToolButton>
      <ToolButton label="Checklist" active={s.task} onClick={() => c().toggleTaskList().run()}>
        <ListChecks />
      </ToolButton>
      <Divider />
      <ToolButton label="Quote" active={s.quote} onClick={() => c().toggleBlockquote().run()}>
        <Quote />
      </ToolButton>
      <ToolButton label="Code block" active={s.codeBlock} onClick={() => c().toggleCodeBlock().run()}>
        <CodeSquare />
      </ToolButton>
      <ToolButton label="Divider" onClick={() => c().setHorizontalRule().run()}>
        <Minus />
      </ToolButton>
      <ToolButton label="Link" active={s.link} onClick={onLink}>
        <Link2 />
      </ToolButton>
      <ToolButton label="Equation" onClick={onMath}>
        <Sigma />
      </ToolButton>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Selection bubble                                                   */
/* ------------------------------------------------------------------ */

export function SelectionBubble({
  editor,
  onAskAI,
  onLink,
}: {
  editor: Editor;
  onAskAI: () => void;
  onLink: () => void;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      highlight: e.isActive("highlight"),
      link: e.isActive("link"),
    }),
  });
  return (
    <BubbleMenu
      editor={editor}
      shouldShow={({ editor: e, from, to }) =>
        from !== to && !e.isActive("codeBlock") && !e.isActive("inlineMath") && !e.isActive("blockMath")
      }
      className="flex items-center gap-0.5 rounded-full border-2 border-vast bg-vast p-1 text-cream"
    >
      <button
        onMouseDown={(e) => e.preventDefault()}
        onClick={onAskAI}
        className="flex h-8 items-center gap-1.5 rounded-full bg-lavender px-3 text-sm font-medium text-vast"
      >
        <Sparkles className="size-4" /> Ask AI
      </button>
      {[
        { on: s.bold, icon: Bold, run: () => editor.chain().focus().toggleBold().run(), label: "Bold" },
        { on: s.italic, icon: Italic, run: () => editor.chain().focus().toggleItalic().run(), label: "Italic" },
        { on: s.highlight, icon: Highlighter, run: () => editor.chain().focus().toggleHighlight().run(), label: "Highlight" },
      ].map(({ on, icon: Icon, run, label }) => (
        <button
          key={label}
          aria-label={label}
          onMouseDown={(e) => e.preventDefault()}
          onClick={run}
          className={cn("grid size-8 place-items-center rounded-full", on ? "bg-cream text-vast" : "hover:bg-cream/15")}
        >
          <Icon className="size-4" />
        </button>
      ))}
      <button
        aria-label={s.link ? "Remove link" : "Add link"}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => (s.link ? editor.chain().focus().unsetLink().run() : onLink())}
        className="grid size-8 place-items-center rounded-full hover:bg-cream/15"
      >
        {s.link ? <Unlink className="size-4" /> : <Link2 className="size-4" />}
      </button>
    </BubbleMenu>
  );
}

/* ------------------------------------------------------------------ */
/*  Link + Math dialogs                                                */
/* ------------------------------------------------------------------ */

export function LinkDialog({
  editor,
  open,
  onOpenChange,
}: {
  editor: Editor;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (open) setUrl(editor.getAttributes("link").href ?? "");
  }, [open, editor]);

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const href = url.trim();
    if (!href) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      const normalized = /^(https?:|mailto:|\/|#)/i.test(href) ? href : `https://${href}`;
      if (editor.state.selection.empty && !editor.isActive("link")) {
        editor
          .chain()
          .focus()
          .insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href: normalized } }] })
          .run();
      } else {
        editor.chain().focus().extendMarkRange("link").setLink({ href: normalized }).run();
      }
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add a link</DialogTitle>
        </DialogHeader>
        <form onSubmit={apply} className="space-y-4">
          <Input autoFocus placeholder="https://example.com" value={url} onChange={(e) => setUrl(e.target.value)} />
          <div className="flex justify-end gap-2">
            {editor.isActive("link") && (
              <Button
                variant="ghost"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run();
                  onOpenChange(false);
                }}
              >
                Remove
              </Button>
            )}
            <Button type="submit" variant="primary">
              Apply
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function MathDialog({
  editor,
  state,
  onClose,
}: {
  editor: Editor;
  state: MathEdit;
  onClose: () => void;
}) {
  const [latex, setLatex] = useState("");
  const [kind, setKind] = useState<"inline" | "block">("inline");
  useEffect(() => {
    if (state) {
      setLatex(state.latex);
      setKind(state.kind);
    }
  }, [state]);

  let preview = "";
  try {
    preview = katex.renderToString(latex || "\\;", { throwOnError: false, displayMode: kind === "block" });
  } catch {
    preview = "";
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!state) return;
    const value = latex.trim();
    const chain = editor.chain().focus();
    if (state.pos !== undefined) {
      if (!value) {
        if (state.kind === "inline") chain.deleteInlineMath({ pos: state.pos }).run();
        else chain.deleteBlockMath({ pos: state.pos }).run();
      } else if (state.kind === "inline") {
        chain.updateInlineMath({ latex: value, pos: state.pos }).run();
      } else {
        chain.updateBlockMath({ latex: value, pos: state.pos }).run();
      }
    } else if (value) {
      if (kind === "inline") chain.insertInlineMath({ latex: value }).run();
      else chain.insertBlockMath({ latex: value }).run();
    }
    onClose();
  }

  return (
    <Dialog open={!!state} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{state?.pos !== undefined ? "Edit equation" : "Insert equation"}</DialogTitle>
          <DialogDescription>
            Write LaTeX. Tip: type <code className="rounded bg-sunken px-1">$$x^2$$</code> inline or{" "}
            <code className="rounded bg-sunken px-1">$$$…$$$</code> on its own line while writing.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4">
          {state?.pos === undefined && (
            <div className="flex gap-2">
              {(["inline", "block"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={cn(
                    "rounded-full border-2 px-4 py-1.5 text-sm font-medium",
                    kind === k ? "border-vast bg-lavender text-vast" : "border-stone"
                  )}
                >
                  {k === "inline" ? "Inline" : "Display block"}
                </button>
              ))}
            </div>
          )}
          <Textarea
            autoFocus
            value={latex}
            onChange={(e) => setLatex(e.target.value)}
            placeholder="e.g. \int_0^1 x^2\,dx = \frac{1}{3}"
            className="font-mono text-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save(e);
            }}
          />
          <div
            className="min-h-16 overflow-x-auto rounded-[16px] border-2 border-dashed border-stone px-4 py-4 text-center text-lg"
            dangerouslySetInnerHTML={{ __html: preview }}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {state?.pos !== undefined && !latex.trim() ? "Remove" : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { EditorContent };
