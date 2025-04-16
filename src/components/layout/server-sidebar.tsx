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
  CreditCard,
  Receipt,
} from "lucide-react";
import { SidebarTags } from "./sidebar-tags";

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

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    title: "Notes",
    items: [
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
    ],
  },
  {
    title: "Billing",
    items: [
      {
        title: "Payment History",
        href: "/dashboard/billing/history",
        icon: <Receipt className="h-5 w-5" />,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        title: "Settings",
        href: "/dashboard/settings",
        icon: <Settings className="h-5 w-5" />,
      },
    ],
  },
];

export async function ServerSidebar() {
  return (
    <>
      <div className="flex h-14 items-center border-b px-4 shrink-0">
        <Link href="/dashboard" className="flex items-center font-semibold">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="absolute -inset-1 bg-black/20 dark:bg-white/20 rounded-full blur-sm" />
              <Edit3 className="h-6 w-6 dark:text-white text-black relative" />
            </div>
            <span className="font-bold text-xl tracking-tight">Notes AI</span>
          </div>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-2 no-scrollbar">
        <nav className="grid items-start px-2 text-sm font-medium gap-2">
          {navGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="space-y-2">
              <div className="px-3 pt-3 pb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </div>
              {group.items.map((item, itemIndex) => (
                <div
                  key={itemIndex}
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
