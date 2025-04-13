"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { File, Archive, Tag, Settings } from "lucide-react";
import TagsList from "../tags/tags-list";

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
    title: "Archived Notes",
    href: "/dashboard/archived",
    icon: <Archive className="h-5 w-5" />,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="h-screen border-r">
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/dashboard" className="flex items-center font-semibold">
          <File className="mr-2 h-5 w-5" />
          <span>Notes</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-2">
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
              <Link href={item.href} className="flex items-center gap-3 px-3">
                {item.icon}
                {item.title}
              </Link>
            </Button>
          ))}
        </nav>
      </div>
      <div className="h-14 border-t px-5">
        <div className="flex items-center opacity-50 gap-2 mt-3">
          <span>Tags</span>
        </div>
        <TagsList />
      </div>
    </div>
  );
}
