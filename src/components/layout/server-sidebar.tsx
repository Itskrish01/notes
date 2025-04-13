import Link from "next/link";
import { File, Archive, Star, Settings } from "lucide-react";
import { SidebarTags } from "./sidebar-tags";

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
          <File className="mr-2 h-5 w-5" />
          <span>Notes</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-2 no-scrollbar">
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

        {/* Server-rendered tags section */}
        <SidebarTags />
      </div>
    </>
  );
}
