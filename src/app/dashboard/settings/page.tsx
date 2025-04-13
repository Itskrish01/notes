import { Suspense } from "react";
import {
  Loader2,
  UserIcon,
  ShieldAlert,
  Database,
  AlertTriangle,
} from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ClientSettings from "@/components/settings/client-settings";
import { Separator } from "@/components/ui/separator";

// Loading skeleton for settings page
function LoadingSettings() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <div className="h-9 w-32 bg-muted/30 rounded-md animate-pulse" />
        <div className="h-5 w-64 bg-muted/30 rounded-md mt-2 animate-pulse" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card Skeleton */}
        <div className="col-span-2 rounded-lg border bg-card shadow-sm p-6">
          <div className="flex items-center gap-2 mb-1.5">
            <UserIcon className="h-5 w-5 text-muted/50" />
            <div className="h-5 w-40 bg-muted/30 rounded-md animate-pulse" />
          </div>
          <div className="h-4 w-96 bg-muted/30 rounded-md mb-6 animate-pulse" />

          {/* Avatar and Name */}
          <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-full bg-muted/30 animate-pulse" />
            <div className="space-y-2">
              <div className="h-5 w-32 bg-muted/30 rounded-md animate-pulse" />
              <div className="h-4 w-48 bg-muted/30 rounded-md animate-pulse" />
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="h-4 w-16 bg-muted/30 rounded-md animate-pulse" />
              <div className="h-10 w-full bg-muted/30 rounded-md animate-pulse" />
            </div>

            <Separator className="my-6" />

            <div className="space-y-4">
              <div className="h-5 w-48 bg-muted/30 rounded-md animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 w-24 bg-muted/30 rounded-md animate-pulse" />
                <div className="h-10 w-full bg-muted/30 rounded-md animate-pulse" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-32 bg-muted/30 rounded-md animate-pulse" />
                <div className="h-10 w-full bg-muted/30 rounded-md animate-pulse" />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <div className="h-10 w-32 bg-muted/30 rounded-md animate-pulse" />
            </div>
          </div>
        </div>

        {/* Side Cards Skeleton */}
        <div className="space-y-6">
          {/* Authentication Info Skeleton */}
          <div className="rounded-lg border bg-card shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert className="h-5 w-5 text-muted/50" />
              <div className="h-5 w-40 bg-muted/30 rounded-md animate-pulse" />
            </div>

            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-4 w-32 bg-muted/30 rounded-md animate-pulse" />
                  <div className="h-5 w-48 bg-muted/30 rounded-md animate-pulse" />
                </div>
              ))}
            </div>
          </div>

          {/* AI Usage Skeleton */}
          <div className="rounded-lg border bg-card shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Database className="h-5 w-5 text-muted/50" />
              <div className="h-5 w-24 bg-muted/30 rounded-md animate-pulse" />
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="h-4 w-36 bg-muted/30 rounded-md animate-pulse" />
                <div className="h-8 w-24 bg-muted/30 rounded-md animate-pulse" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-32 bg-muted/30 rounded-md animate-pulse" />
                <div className="h-5 w-40 bg-muted/30 rounded-md animate-pulse" />
              </div>
            </div>
          </div>

          {/* Danger Zone Skeleton */}
          <div className="rounded-lg border border-destructive/20 bg-card shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="h-5 w-5 text-destructive/50" />
              <div className="h-5 w-32 bg-destructive/20 rounded-md animate-pulse" />
            </div>
            <div className="h-4 w-full bg-muted/30 rounded-md mb-4 animate-pulse" />
            <div className="h-10 w-32 bg-destructive/20 rounded-md animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Async component to fetch data
async function SettingsContent() {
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

export default async function SettingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <Suspense fallback={<LoadingSettings />}>
      <SettingsContent />
    </Suspense>
  );
}
