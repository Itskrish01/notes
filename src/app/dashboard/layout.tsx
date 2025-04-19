import { ClientSidebarWrapper } from "@/components/layout/client-sidebar-wrapper";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ServerSidebar } from "@/components/layout/server-sidebar";
import { TopBar } from "@/components/layout/top-bar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Get user's credits
  const userWithCredits = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    select: {
      credits: true,
    },
  });

  // Add credits to user object
  const enhancedUser = {
    ...user,
    credits: userWithCredits?.credits,
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-background overflow-hidden">
      {/* Desktop sidebar - visible on md breakpoint and up */}
      <div className="hidden md:block w-64 flex-shrink-0 h-screen border-r">
        <ClientSidebarWrapper>
          <ServerSidebar />
        </ClientSidebarWrapper>
      </div>

      <div className="flex flex-col w-full h-screen overflow-hidden relative">
        {/* Mobile sidebar - hidden by default until toggled */}
        <div className="md:hidden">
          <ClientSidebarWrapper>
            <ServerSidebar />
          </ClientSidebarWrapper>
        </div>

        <TopBar user={enhancedUser} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
