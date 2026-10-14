"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#product", label: "Product" },
  { href: "/#ai", label: "AI co-writer" },
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Pricing" },
];

export function NavPill() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200",
        scrolled ? "border-line bg-canvas/80 shadow-nav backdrop-blur-xl" : "border-transparent bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-5 sm:px-8">
        <Logo />
        <ul className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-3.5 py-2 text-[15px] font-medium text-text transition-colors duration-200 hover:text-primary"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {!loading && !user && (
            <Link href="/login" className="hidden px-2 text-[15px] font-medium text-text hover:text-primary sm:inline">
              Log in
            </Link>
          )}
          <Button asChild variant="primary" size="sm" className="h-9 px-4">
            <Link href={user ? "/dashboard" : "/register"}>
              {user ? "Open notes" : "Get started free"} <ArrowRight />
            </Link>
          </Button>
          <button
            className="grid size-9 place-items-center rounded-full hover:bg-hover md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="animate-rise border-t border-line bg-canvas/95 px-5 pb-4 pt-2 backdrop-blur-xl md:hidden">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-[16px] font-medium text-text hover:bg-hover"
            >
              {l.label}
            </a>
          ))}
          {!user && (
            <Link href="/login" className="block rounded-xl px-3 py-2.5 text-[16px] font-medium text-text hover:bg-hover">
              Log in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
