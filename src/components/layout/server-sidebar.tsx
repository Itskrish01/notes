import { Suspense } from "react";
import Link from "next/link";
import {
  File,
  Archive,
  Star,
  Settings,
  Tag,
  Edit3,
  Loader2,
} from "lucide-react";
import { SidebarTags } from "./sidebar-tags";
import { AIUsageStatus } from "./ai-usage-status";

// Loading skeleton for the tags section
function TagsSkeleton() {
  return (
    <div className="px-2 py-4">
      <div className="px-3 mb-2">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Tag className="h-4 w-4" />
          <div className="h-4 w-16 bg-muted/30 rounded-md animate-pulse" />
        </div>
      </div>
      <div className="space-y-1">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="px-3 py-2">
            <div className="h-4 w-28 bg-muted/30 rounded-md animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Loading skeleton for AI usage status
function AIUsageStatusSkeleton() {
  return (
    <div className="px-2 py-2">
      <div className="h-12 bg-muted/30 rounded-md animate-pulse" />
    </div>
  );
}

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

export async function ServerSidebar() {
  return (
    <>
      <div className="flex h-14 items-center border-b px-4 shrink-0">
        <Link href="/dashboard" className="flex items-center font-semibold">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="absolute -inset-1 bg-white/20 rounded-full blur-sm" />
              <Edit3 className="h-6 w-6 text-white relative" />
            </div>
            <span className="font-bold text-xl tracking-tight">Notes AI</span>
          </div>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-2 no-scrollbar">
        {/* AI Usage Status - Display token limit warning */}
        <Suspense fallback={<AIUsageStatusSkeleton />}>
          <AIUsageStatus />
        </Suspense>

        <nav className="grid items-start px-2 text-sm font-medium gap-2">
          {navItems.map((item, index) => (
            <div
              key={index}
              className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-secondary/50 transition-colors"
            >
              <Link
                href={item.href}
                className="flex items-center gap-3 w-full"
                prefetch={false}
              >
                {item.icon}
                {item.title}
              </Link>
            </div>
          ))}
        </nav>

        {/* Server-rendered tags section with Suspense */}
        <Suspense fallback={<TagsSkeleton />}>
          <SidebarTags />
        </Suspense>
      </div>
    </>
  );
}
