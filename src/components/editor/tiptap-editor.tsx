"use client";

import { useEditor, EditorContent, Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import { Mathematics } from "@tiptap-pro/extension-mathematics";
import { useState, useEffect, useCallback } from "react";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Code,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Link as LinkIcon,
  Heading1,
  Heading2,
  Heading3,
  Image,
  Check,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import debounce from "lodash/debounce";
import { Separator } from "@/components/ui/separator";

interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  autofocus?: boolean;
  title: string;
  onTitleChange: (title: string) => void;
  onSave: () => void;
  saving: boolean;
}

// Helper function to clean AI-generated content
const cleanAIContent = (content: string): string => {
  // Remove markdown triple backticks with language identifiers
  return content.replace(/```(\w+)?\n|```/g, "");
};

export function TiptapEditor({
  content,
  onChange,
  placeholder = "Start writing...",
  autofocus = false,
  title,
  onTitleChange,
  onSave,
  saving,
}: TiptapEditorProps) {
  const [linkUrl, setLinkUrl] = useState<string>("");
  const [showLinkInput, setShowLinkInput] = useState<boolean>(false);

  const debouncedOnChange = useCallback(
    debounce((newContent: string) => {
      onChange(newContent);
    }, 500),
    [onChange]
  );

  const lowlight = createLowlight(common);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Mathematics,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class:
            "text-primary underline decoration-primary/30 hover:decoration-primary",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      Underline,
      CodeBlockLowlight.configure({ lowlight }),
    ],
    content: cleanAIContent(content),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose dark:prose-invert prose-headings:font-medium prose-p:text-base prose-headings:text-foreground focus:outline-none max-w-none min-h-[400px] py-4 px-5",
      },
    },
    onUpdate: ({ editor }) => {
      debouncedOnChange(editor.getHTML());
    },
    autofocus,
  });

  useEffect(() => {
    // Update editor content when content prop changes, but clean it first
    if (editor && content !== editor.getHTML()) {
      const cleanedContent = cleanAIContent(content);
      editor.commands.setContent(cleanedContent);
    }
  }, [editor, content]);

  const handleLinkSubmit = useCallback(() => {
    if (editor && linkUrl) {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: linkUrl })
        .run();
      setShowLinkInput(false);
      setLinkUrl("");
    }
  }, [editor, linkUrl]);

  const addLink = useCallback(() => {
    setShowLinkInput(true);
  }, []);

  const MenuButton = ({
    isActive = false,
    onClick,
    disabled = false,
    icon,
    tooltip,
  }: {
    isActive?: boolean;
    onClick: () => void;
    disabled?: boolean;
    icon: React.ReactNode;
    tooltip: string;
  }) => (
    <Toggle
      size="sm"
      pressed={isActive}
      onPressedChange={onClick}
      disabled={disabled}
      aria-label={tooltip}
      className="h-8 w-8 p-0 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
    >
      {icon}
    </Toggle>
  );

  if (!editor) {
    return <div>Loading editor...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center gap-0.5 p-1.5 px-2.5 bg-muted/30">
        <MenuButton
          isActive={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          icon={<Bold className="h-4 w-4" />}
          tooltip="Bold"
        />
        <MenuButton
          isActive={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          icon={<Italic className="h-4 w-4" />}
          tooltip="Italic"
        />
        <MenuButton
          isActive={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          icon={<UnderlineIcon className="h-4 w-4" />}
          tooltip="Underline"
        />
        <MenuButton
          isActive={editor.isActive("code")}
          onClick={() => editor.chain().focus().toggleCode().run()}
          icon={<Code className="h-4 w-4" />}
          tooltip="Code"
        />

        <Separator orientation="vertical" className="mx-1 h-6" />

        <MenuButton
          isActive={editor.isActive("heading", { level: 1 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          icon={<Heading1 className="h-4 w-4" />}
          tooltip="Heading 1"
        />
        <MenuButton
          isActive={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          icon={<Heading2 className="h-4 w-4" />}
          tooltip="Heading 2"
        />
        <MenuButton
          isActive={editor.isActive("heading", { level: 3 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          icon={<Heading3 className="h-4 w-4" />}
          tooltip="Heading 3"
        />

        <Separator orientation="vertical" className="mx-1 h-6" />

        <MenuButton
          isActive={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          icon={<List className="h-4 w-4" />}
          tooltip="Bullet List"
        />
        <MenuButton
          isActive={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          icon={<ListOrdered className="h-4 w-4" />}
          tooltip="Ordered List"
        />
        <MenuButton
          isActive={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          icon={<Quote className="h-4 w-4" />}
          tooltip="Blockquote"
        />
        <MenuButton
          isActive={editor.isActive("link")}
          onClick={addLink}
          icon={<LinkIcon className="h-4 w-4" />}
          tooltip="Link"
        />

        <Separator orientation="vertical" className="mx-1 h-6" />

        <MenuButton
          isActive={false}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          icon={<Undo className="h-4 w-4" />}
          tooltip="Undo"
        />
        <MenuButton
          isActive={false}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          icon={<Redo className="h-4 w-4" />}
          tooltip="Redo"
        />
      </div>

      {showLinkInput && (
        <div className="flex items-center p-2 bg-card border-y">
          <Input
            type="url"
            placeholder="Enter URL"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            className="flex-1 h-8 text-sm"
            autoFocus
          />
          <Button
            size="sm"
            onClick={handleLinkSubmit}
            className="ml-2 h-8"
            variant="outline"
          >
            <Check className="h-4 w-4 mr-1" /> Apply
          </Button>
          <Button
            size="sm"
            onClick={() => setShowLinkInput(false)}
            variant="ghost"
            className="ml-1 h-8"
          >
            Cancel
          </Button>
        </div>
      )}

      <EditorContent editor={editor} className="flex-1" />
    </div>
  );
}
