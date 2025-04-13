import { Loader2 } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ClientSettings from "@/components/settings/client-settings";

export default async function SettingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch user data with related information
  const userData = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    include: {
      accounts: true,
      aiUsage: {
        orderBy: {
          lastUpdated: "desc",
        },
        take: 1,
      },
    },
  });

  if (!userData) {
    redirect("/login");
  }

  // Format dates for serialization
  const formattedUserData = {
    ...userData,
    createdAt: userData.createdAt.toISOString(),
    updatedAt: userData.updatedAt.toISOString(),
    aiUsage: userData.aiUsage.map((usage) => ({
      ...usage,
      lastUpdated: usage.lastUpdated.toISOString(),
    })),
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account and preferences
        </p>
      </div>

      <ClientSettings initialUserData={formattedUserData} />
    </div>
  );
}
