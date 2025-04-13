"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Search, LogOut, User, X } from "lucide-react";
import { signOut } from "next-auth/react";
import { ModeToggle } from "../theme/theme-toggle";
import { useState, useEffect, useRef } from "react";

interface TopBarProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function TopBar({ user }: TopBarProps) {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/login" });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const toggleSearch = () => {
    setIsSearchVisible(!isSearchVisible);
    // Focus the search input when opened
    if (!isSearchVisible) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  };

  // Close search when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node) &&
        isSearchVisible
      ) {
        setIsSearchVisible(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSearchVisible]);

  // Close search on escape key
  useEffect(() => {
    function handleEscKey(event: KeyboardEvent) {
      if (event.key === "Escape" && isSearchVisible) {
        setIsSearchVisible(false);
      }
    }

    document.addEventListener("keydown", handleEscKey);
    return () => {
      document.removeEventListener("keydown", handleEscKey);
    };
  }, [isSearchVisible]);

  return (
    <div className="flex h-14 items-center justify-between border-b px-2 sm:px-4">
      {/* Space for the sidebar toggle on mobile */}
      <div className="w-8 md:hidden"></div>

      {/* Mobile: Show search icon button */}
      <div className="ml-auto md:hidden">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSearch}
          aria-label="Toggle search"
        >
          <Search className="h-5 w-5" />
        </Button>
      </div>

      {/* Search bar - hidden on mobile unless toggled */}
      <div
        ref={searchRef}
        className={`${
          isSearchVisible
            ? "flex absolute left-0 right-0 top-14 p-3 border-b bg-background z-20 shadow-md"
            : "hidden"
        } md:flex md:relative md:top-0 md:shadow-none md:border-0 md:p-0 md:flex-1 md:z-auto md:items-center md:gap-2 md:max-w-md lg:max-w-lg mx-auto`}
      >
        <div className="relative w-full flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            placeholder="Search notes..."
            className="pl-9 pr-8 flex-1"
          />
          {isSearchVisible && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 h-full aspect-square rounded-l-none"
              onClick={() => setIsSearchVisible(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Right side icons */}
      <div className="flex items-center gap-1 sm:gap-2 ml-auto">
        <ModeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={user.image ?? undefined}
                  alt={user.name || "User"}
                />
                <AvatarFallback>
                  {user.name ? getInitials(user.name) : "U"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="text-sm font-medium">
              {user.name || user.email || "User"}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="flex items-center gap-2 cursor-pointer">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleSignOut}
              className="flex items-center gap-2 text-destructive cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
