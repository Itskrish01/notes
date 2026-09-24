"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#ai", label: "AI co-writer" },
  { href: "/#how", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
];

export function NavPill() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-5">
      <nav
        className={cn(
          "mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 rounded-full border-2 border-line bg-surface pl-5 pr-2 transition-[transform] sm:pl-7",
          scrolled && "sm:translate-y-0"
        )}
      >
        <Logo />
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-4 py-2 text-[15px] font-medium text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          {!loading && !user && (
            <Button asChild variant="ghost" size="sm" className="hidden rounded-full sm:inline-flex">
              <Link href="/login">Log in</Link>
            </Button>
          )}
          <Button asChild variant="primary" size="md" className="rounded-full">
            <Link href={user ? "/dashboard" : "/register"}>
              {user ? "Open notes" : "Start writing"}
              <ArrowUpRight />
            </Link>
          </Button>
          <button
            className="grid size-11 place-items-center rounded-full hover:bg-sunken lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="mx-auto mt-2 max-w-[1200px] animate-rise rounded-[32px] border-2 border-line bg-surface p-3 lg:hidden">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-[18px] px-4 py-3 text-lg font-medium hover:bg-sunken"
            >
              {l.label}
            </a>
          ))}
          {!user && (
            <Link href="/login" className="block rounded-[18px] px-4 py-3 text-lg font-medium hover:bg-sunken">
              Log in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
