import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { Toaster } from "sonner";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col md:flex-row h-screen bg-background overflow-hidden">
      {/* Sidebar for desktop - always visible */}
      <div className="hidden md:block w-64 flex-shrink-0 h-screen border-r">
        <Sidebar />
      </div>

      {/* Main content area */}
      <div className="flex flex-col w-full h-screen overflow-hidden relative">
        {/* Mobile sidebar - positioned absolutely */}
        <div className="md:hidden absolute z-40">
          <Sidebar />
        </div>

        {/* TopBar and content */}
        <TopBar user={user} />
        <main className="flex-1 overflow-auto pb-8">{children}</main>
      </div>
    </div>
  );
}
