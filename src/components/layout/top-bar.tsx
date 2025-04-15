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
import { Search, LogOut, User, X, Coins, AlertCircle } from "lucide-react";
import { signOut } from "next-auth/react";
import { ModeToggle } from "../theme/theme-toggle";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

interface TopBarProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    credits?: {
      amount: number;
    } | null;
  };
}

export function TopBar({ user }: TopBarProps) {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Consider credits low if less than 10
  const isLowCredits = user.credits && user.credits.amount < 10;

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

  const goToSettings = () => {
    router.push("/dashboard/settings");
  };

  return (
    <div className="flex h-14 items-center justify-between border-b px-2 sm:px-4">
      {/* Space for the sidebar toggle on mobile */}
      <div className="w-8 md:hidden"></div>

      {/* Right side icons */}
      <div className="flex items-center gap-1 sm:gap-2 ml-auto">
        {user.credits && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                {isLowCredits ? (
                  <motion.div
                    initial={{ scale: 1 }}
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{
                      repeat: Infinity,
                      repeatType: "loop",
                      duration: 2,
                      repeatDelay: 1,
                    }}
                    onClick={goToSettings}
                    className="flex items-center gap-1.5 text-sm font-medium mr-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 rounded-full shadow-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-all cursor-pointer"
                  >
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span className="font-semibold tracking-tight">
                      {user.credits.amount}
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-1.5 text-sm font-medium mr-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-default"
                  >
                    <Coins className="h-3.5 w-3.5 text-zinc-800 dark:text-zinc-200" />
                    <span className="font-semibold tracking-tight">
                      {user.credits.amount}
                    </span>
                  </motion.div>
                )}
              </TooltipTrigger>
              <TooltipContent className="z-[200]">
                {isLowCredits ? (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      Low Credits!
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Click to purchase more credits
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-medium">AI Credits Available</p>
                    <p className="text-xs text-muted-foreground">
                      Used for AI-powered features
                    </p>
                  </div>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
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
            <DropdownMenuItem
              asChild
              className="flex items-center gap-2 cursor-pointer"
            >
              <Link href="/dashboard/settings">
                <User className="h-4 w-4" />
                <span>Settings</span>
              </Link>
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
