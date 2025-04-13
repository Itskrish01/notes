"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  PanelLeft,
  PanelLeftClose,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function SidebarToggle() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Toggle sidebar function
  const toggleSidebar = useCallback(
    (isOpen: boolean, isMobileView: boolean) => {
      const sidebar = document.querySelector(".sidebar-container");
      const content = document.querySelector(".note-content-container");

      if (!sidebar || !content) return;

      if (isOpen) {
        sidebar.classList.add("translate-x-0", "shadow-lg", "md:shadow-none");
        sidebar.classList.remove(
          "-translate-x-full",
          "md:-translate-x-[calc(100%-5px)]",
          "md:w-5",
          "md:opacity-60"
        );

        content.classList.add("md:ml-0");
        content.classList.remove("md:ml-1");

        // Show notes list
        const notesList = document.querySelector(".notes-list-container");
        if (notesList) notesList.classList.remove("md:invisible");

        // Show sidebar header text
        const sidebarHeaderText = document.querySelector(
          ".sidebar-header-text"
        );
        if (sidebarHeaderText)
          sidebarHeaderText.classList.remove("md:opacity-0");

        // Remove indicator line
        const indicatorLine = document.getElementById("sidebar-indicator-line");
        if (indicatorLine) {
          indicatorLine.remove();
        }
      } else {
        sidebar.classList.remove(
          "translate-x-0",
          "shadow-lg",
          "md:shadow-none"
        );
        sidebar.classList.add(
          "-translate-x-full",
          "md:-translate-x-[calc(100%-5px)]",
          "md:w-5",
          "md:opacity-60"
        );

        content.classList.remove("md:ml-0");
        content.classList.add("md:ml-1");

        // Hide notes list
        const notesList = document.querySelector(".notes-list-container");
        if (notesList) notesList.classList.add("md:invisible");

        // Hide sidebar header text
        const sidebarHeaderText = document.querySelector(
          ".sidebar-header-text"
        );
        if (sidebarHeaderText) sidebarHeaderText.classList.add("md:opacity-0");

        // Add indicator line
        const indicatorLine = document.getElementById("sidebar-indicator-line");
        if (!indicatorLine) {
          const line = document.createElement("div");
          line.id = "sidebar-indicator-line";
          line.className =
            "absolute inset-y-0 right-0 w-1 bg-primary/10 hidden md:block";
          if (sidebar) sidebar.appendChild(line);
        }
      }

      // Update backdrop for mobile
      updateBackdrop(isOpen && isMobileView);
    },
    []
  );

  const updateBackdrop = useCallback((show: boolean) => {
    let backdrop = document.getElementById("sidebar-backdrop");

    if (show) {
      if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "sidebar-backdrop";
        backdrop.className =
          "fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden transition-all";
        document.body.appendChild(backdrop);
      }
    } else if (backdrop) {
      backdrop.remove();
    }
  }, []);

  const handleToggle = useCallback(() => {
    const newState = !sidebarOpen;
    setSidebarOpen(newState);
    toggleSidebar(newState, isMobile);
  }, [sidebarOpen, isMobile, toggleSidebar]);

  // Initial setup
  useEffect(() => {
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);
    setSidebarOpen(!mobile);

    // Apply initial state
    toggleSidebar(!mobile, mobile);
  }, [toggleSidebar]);

  // Handle resize
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      // Auto-close sidebar on mobile
      if (mobile && sidebarOpen) {
        setSidebarOpen(false);
        toggleSidebar(false, true);
      } else if (!mobile && !sidebarOpen) {
        setSidebarOpen(true);
        toggleSidebar(true, false);
      }
    };

    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, [sidebarOpen, toggleSidebar]);

  // Handle backdrop clicks
  useEffect(() => {
    const backdrop = document.getElementById("sidebar-backdrop");
    if (backdrop) {
      const handleBackdropClick = () => handleToggle();
      backdrop.addEventListener("click", handleBackdropClick);
      return () => backdrop.removeEventListener("click", handleBackdropClick);
    }
  }, [handleToggle]);

  return (
    <>
      {/* Mobile sidebar toggle */}
      <Button
        id="mobile-toggle"
        variant="outline"
        size="sm"
        onClick={handleToggle}
        className={cn(
          "absolute top-3 z-50 transition-all md:hidden",
          sidebarOpen ? "left-[256px] sm:left-[294px] shadow-sm" : "right-4"
        )}
        aria-label={sidebarOpen ? "Close sidebar" : "Open notes list"}
      >
        {sidebarOpen ? (
          <PanelLeftClose size={16} className="mr-1" />
        ) : (
          <PanelLeft size={16} className="mr-1" />
        )}
        <span className="text-xs">{sidebarOpen ? "Hide" : "Notes"}</span>
      </Button>

      {/* Desktop toggle button - more subtle */}
      <Button
        id="desktop-toggle"
        variant={sidebarOpen ? "ghost" : "outline"}
        size="icon"
        onClick={handleToggle}
        className={cn(
          "absolute -left-3 top-24 z-50 hidden md:flex h-6 w-6 rounded-full shadow-sm transition-all",
          sidebarOpen ? "translate-x-[285px]" : "translate-x-3 bg-background"
        )}
        aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
      >
        {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </Button>
    </>
  );
}
