"use client";

import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useRouter } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

type Note = {
  id: string;
  title: string;
  content: string;
  tags: { id: string; name: string }[];
  createdAt: string;
  updatedAt: string;
};

interface ClientSearchProps {
  notes: Note[];
}

export default function ClientSearch({ notes }: ClientSearchProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Set up keyboard shortcut for Command + K to open search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Focus input when dialog opens
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [open]);

  // Filter notes based on search term
  const filteredNotes = notes.filter((note) => {
    const searchTermLower = searchTerm.toLowerCase();
    return (
      note.title.toLowerCase().includes(searchTermLower) ||
      note.content
        .replace(/<[^>]*>/g, " ") // Remove HTML tags
        .toLowerCase()
        .includes(searchTermLower) ||
      note.tags.some((tag) => tag.name.toLowerCase().includes(searchTermLower))
    );
  });

  const handleSelect = (noteId: string) => {
    setOpen(false);
    router.push(`/dashboard/notes/${noteId}`);
  };

  return (
    <>
      <Button
        variant="outline"
        className="flex items-center gap-2 h-10 sm:w-[200px] justify-between"
        onClick={() => setOpen(true)}
      >
        <div className="flex items-center">
          <Search className="h-4 w-4 mr-2 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Search notes...</span>
        </div>
        <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          <CommandInput
            ref={inputRef}
            placeholder="Search notes by title, content, or tags..."
            className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
            value={searchTerm}
            onValueChange={setSearchTerm}
          />
          {searchTerm && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setSearchTerm("")}
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </Button>
          )}
        </div>
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Notes">
            {filteredNotes.slice(0, 10).map((note) => (
              <CommandItem
                key={note.id}
                onSelect={() => handleSelect(note.id)}
                className="flex flex-col items-start"
              >
                <div className="font-medium">{note.title}</div>
                <div className="text-xs text-muted-foreground line-clamp-1">
                  {note.content.replace(/<[^>]*>/g, " ").substring(0, 60)}
                  {note.content.length > 60 && "..."}
                </div>
                {note.tags.length > 0 && (
                  <div className="flex gap-1 mt-1">
                    {note.tags.slice(0, 3).map((tag) => (
                      <div
                        key={tag.id}
                        className="px-1.5 py-0.5 rounded-sm bg-secondary text-[10px] text-secondary-foreground"
                      >
                        {tag.name}
                      </div>
                    ))}
                    {note.tags.length > 3 && (
                      <div className="px-1.5 py-0.5 rounded-sm bg-secondary text-[10px] text-secondary-foreground">
                        +{note.tags.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </CommandItem>
            ))}
            {filteredNotes.length > 10 && (
              <div className="py-1.5 px-2 text-xs text-muted-foreground">
                Showing 10 of {filteredNotes.length} results
              </div>
            )}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
