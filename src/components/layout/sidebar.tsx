"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { File, Archive, Menu, X, Star, Settings } from "lucide-react";
import TagsList from "../tags/tags-list";
import { useState, useEffect } from "react";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  {
    title: "All Notes",
    href: "/dashboard",
    icon: <File className="h-5 w-5" />,
  },
  {
    title: "Favorites",
    href: "/dashboard/favorites",
    icon: <Star className="h-5 w-5" />,
  },
  {
    title: "Archived Notes",
    href: "/dashboard/archived",
    icon: <Archive className="h-5 w-5" />,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: <Settings className="h-5 w-5" />,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if window is available (client-side)
    if (typeof window !== "undefined") {
      const checkScreenSize = () => {
        setIsMobile(window.innerWidth < 768);
      };

      // Initial check
      checkScreenSize();

      // Add event listener for resize
      window.addEventListener("resize", checkScreenSize);

      // Cleanup
      return () => window.removeEventListener("resize", checkScreenSize);
    }
  }, []);

  // Close sidebar when navigating on mobile
  useEffect(() => {
    if (isMobile) {
      setIsOpen(false);
    }
  }, [pathname, isMobile]);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  // Fix for iOS Safari overscroll issue
  useEffect(() => {
    if (isOpen && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, isMobile]);

  return (
    <>
      {/* Mobile menu button - positioned in the topbar area */}
      {isMobile && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-2 top-3 z-50"
          onClick={toggleSidebar}
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 h-full w-64 transform border-r bg-background transition-transform duration-200 ease-in-out flex flex-col",
          isMobile && !isOpen && "-translate-x-full",
          isMobile && isOpen && "translate-x-0",
          !isMobile && "relative w-full translate-x-0"
        )}
      >
        <div className="flex h-14 items-center border-b px-4 shrink-0">
          <Link
            href="/dashboard"
            className="flex items-center font-semibold"
            onClick={() => isMobile && setIsOpen(false)}
          >
            <File className="mr-2 h-5 w-5" />
            <span>Notes</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto py-2 no-scrollbar">
          <nav className="grid items-start px-2 text-sm font-medium gap-2">
            {navItems.map((item, index) => (
              <Button
                key={index}
                asChild
                variant={pathname === item.href ? "secondary" : "ghost"}
                className={cn(
                  "justify-start",
                  pathname === item.href &&
                    "bg-secondary font-medium text-secondary-foreground"
                )}
              >
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-3"
                  onClick={() => isMobile && setIsOpen(false)}
                >
                  {item.icon}
                  {item.title}
                </Link>
              </Button>
            ))}
          </nav>

          {/* Tags section */}
          <div className="mt-4 px-2">
            <div className="flex items-center opacity-70 gap-2 mb-2 px-2">
              <span className="text-sm font-medium">Tags</span>
            </div>
            <div className="overflow-y-auto max-h-[30vh]">
              <TagsList />
            </div>
          </div>
        </div>
      </div>

      {/* Backdrop for mobile */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
    </>
  );
}
