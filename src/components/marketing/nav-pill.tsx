"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#ai", label: "AI" },
  { href: "/#how", label: "How it works" },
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
        "sticky top-0 z-40 bg-canvas/90 backdrop-blur transition-shadow duration-200",
        scrolled && "shadow-nav"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-5 sm:px-8">
        <Logo />
        <ul className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-lg px-3 py-2 text-[15px] font-medium text-ink/55 transition-colors duration-200 hover:text-ink"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          {!loading && !user && (
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/login">Log in</Link>
            </Button>
          )}
          <Button asChild variant="primary" size="sm">
            <Link href={user ? "/dashboard" : "/register"}>{user ? "Open Notes AI" : "Get Notes AI free"}</Link>
          </Button>
          <button
            className="grid size-9 place-items-center rounded-lg hover:bg-hover md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="animate-rise border-t border-line bg-canvas px-5 pb-4 pt-2 md:hidden">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-[16px] font-medium text-ink/80 hover:bg-hover"
            >
              {l.label}
            </a>
          ))}
          {!user && (
            <Link href="/login" className="block rounded-lg px-3 py-2.5 text-[16px] font-medium text-ink/80 hover:bg-hover">
              Log in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
