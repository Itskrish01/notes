"use client";

import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Loader2,
  ShieldAlert,
  User as UserIcon,
  Key,
  Database,
  AlertTriangle,
  Camera,
  Save,
  Trash2,
  Calendar,
  Clock,
  CreditCard,
  TrendingUp,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getInitials } from "@/lib/utils";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";

interface ClientSettingsProps {
  initialUserData: any; // Replace with proper type
}

export default function ClientSettings({
  initialUserData,
}: ClientSettingsProps) {
  const { loading, updateProfile, deleteAccount } = useSettings();
  const router = useRouter();

  const [name, setName] = useState(initialUserData?.name || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);

  // Check if the user is using social login (Google)
  const isGoogleLogin = initialUserData?.accounts?.some(
    (account: any) => account?.provider?.toLowerCase() === "google"
  );

  // Helper to format the provider name for display
  const formatProviderName = (provider: string) => {
    if (!provider) return "Email/Password";
    return provider.charAt(0).toUpperCase() + provider.slice(1);
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate password
    if (password && password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    await updateProfile({
      name,
      password: password || undefined,
    });

    // Clear password fields
    setPassword("");
    setConfirmPassword("");
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error("Please type DELETE to confirm");
      return;
    }

    const success = await deleteAccount();
    if (success) {
      setShowDeleteDialog(false);
    }
  };

  const handlePurchaseCredits = async (packageType: string) => {
    try {
      setPurchaseLoading(true);
      const response = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ packageType }),
      });

      if (!response.ok) {
        throw new Error("Failed to create PayPal order");
      }

      const data = await response.json();

      // Find the PayPal approval link
      if (data.links) {
        const approvalLink = data.links.find(
          (link: { rel: string; href: string }) =>
            link.rel === "approve" || link.rel === "payer-action"
        );
        if (approvalLink) {
          window.location.href = approvalLink.href;
        } else {
          throw new Error("PayPal approval link not found");
        }
      } else {
        throw new Error("No links found in PayPal response");
      }
    } catch (error) {
      console.error("Error creating PayPal order:", error);
      toast.error("Could not process payment request. Please try again later.");
    } finally {
      setPurchaseLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Profile Card */}
        <motion.div
          className="md:col-span-8 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-background text-black dark:text-white shadow-sm"
          whileHover={{ scale: 1.001 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <div className="p-4">
            <motion.div
              className="flex items-center gap-2 mb-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <UserIcon className="h-4 w-4 text-black dark:text-white" />
              <h2 className="text-base font-semibold">Profile</h2>
            </motion.div>

            <form onSubmit={handleProfileUpdate} className="space-y-4 mt-3">
              <motion.div
                className="flex items-center gap-4 mb-4 py-3 border-b border-zinc-100 dark:border-zinc-800"
                onHoverStart={() => setIsHovered(true)}
                onHoverEnd={() => setIsHovered(false)}
              >
                <div className="relative">
                  <Avatar className="h-14 w-14 border border-zinc-200 dark:border-zinc-700">
                    <AvatarImage
                      src={initialUserData?.image ?? undefined}
                      alt={initialUserData?.name || "User"}
                    />
                    <AvatarFallback className="text-base bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                      {initialUserData?.name
                        ? getInitials(initialUserData.name)
                        : "U"}
                    </AvatarFallback>
                  </Avatar>
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-full cursor-pointer"
                    >
                      <Camera className="h-4 w-4 text-white" />
                    </motion.div>
                  )}
                </div>
                <div>
                  <h3 className="text-base font-medium">
                    {initialUserData?.name || "User"}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {initialUserData?.email}
                  </p>
                </div>
              </motion.div>

              <motion.div
                className="space-y-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Label htmlFor="name" className="text-xs font-medium">
                  Name
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="h-9 text-sm bg-transparent border-zinc-200 dark:border-zinc-800 focus:border-black dark:focus:border-white"
                />
              </motion.div>

              {/* Only show password fields for non-Google users */}
              {!isGoogleLogin && (
                <motion.div
                  className="space-y-3 mt-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="flex items-center gap-2">
                    <Key className="h-4 w-4 text-black dark:text-white" />
                    <h3 className="text-base font-medium">Password</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-xs font-medium">
                        New Password
                      </Label>
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="New password"
                        className="h-9 text-sm bg-transparent border-zinc-200 dark:border-zinc-800 focus:border-black dark:focus:border-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="confirmPassword"
                        className="text-xs font-medium"
                      >
                        Confirm Password
                      </Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="h-9 text-sm bg-transparent border-zinc-200 dark:border-zinc-800 focus:border-black dark:focus:border-white"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              <motion.div
                className="flex justify-end pt-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Button
                  disabled={loading || (!name && !password)}
                  className={cn(
                    "transition-all h-9 rounded-md text-sm font-medium bg-black hover:bg-zinc-800 text-white dark:bg-white dark:text-black dark:hover:bg-zinc-200 gap-1.5",
                    loading ? "opacity-70" : ""
                  )}
                >
                  {loading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  Save
                </Button>
              </motion.div>
            </form>
          </div>
        </motion.div>

        {/* Authentication Info */}
        <motion.div
          className="md:col-span-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white shadow-sm"
          whileHover={{ scale: 1.001 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <ShieldAlert className="h-4 w-4 text-black dark:text-white" />
              <h2 className="text-base font-semibold">Account</h2>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-2">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Provider
                </span>
                <Badge
                  variant="outline"
                  className="text-xs bg-zinc-100 dark:bg-zinc-800 border-0 text-zinc-800 dark:text-zinc-200"
                >
                  {initialUserData?.accounts?.[0]?.provider
                    ? formatProviderName(initialUserData.accounts[0].provider)
                    : "Email/Password"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="flex items-start gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Created
                    </p>
                    <p className="text-xs font-medium">
                      {format(
                        new Date(initialUserData?.createdAt),
                        "MMM d, yyyy"
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Updated
                    </p>
                    <p className="text-xs font-medium">
                      {format(
                        new Date(initialUserData?.updatedAt),
                        "MMM d, yyyy"
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Credits Card - Compact Version */}
        <motion.div
          className="md:col-span-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white shadow-sm"
          whileHover={{ scale: 1.001 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-black dark:text-white" />
                <h2 className="text-base font-semibold">AI Credits</h2>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-xs font-medium rounded-md bg-transparent border-zinc-200 dark:border-zinc-800 text-black dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900"
                onClick={() => setShowPurchaseDialog(true)}
              >
                <CreditCard className="h-3 w-3 mr-1" />
                Buy
              </Button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold tracking-tight mb-1">
                  {initialUserData.credits?.amount}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Available credits
                </p>
              </div>
              <TrendingUp className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            </div>
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          className="md:col-span-4 rounded-lg border border-red-200 dark:border-red-900/30 bg-white dark:bg-zinc-950 text-black dark:text-white shadow-sm"
          whileHover={{ scale: 1.001 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <h2 className="text-base font-semibold text-red-500">
                Danger Zone
              </h2>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
              Permanently delete your account and all associated data.
            </p>

            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
              <DialogTrigger asChild>
                <Button
                  variant="destructive"
                  className="h-9 text-sm font-medium bg-red-500 hover:bg-red-600 text-white gap-1.5 rounded-md w-full"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Account
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[380px] bg-white dark:bg-zinc-950 text-black dark:text-white border-zinc-200 dark:border-zinc-800">
                <DialogHeader>
                  <DialogTitle className="text-red-500 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Delete Account
                  </DialogTitle>
                  <DialogDescription className="pt-2 text-xs text-zinc-500 dark:text-zinc-400">
                    This will permanently delete your account and all associated
                    data including notes, tags, and AI usage.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 py-2">
                  <p className="text-sm font-medium">
                    Type <span className="font-bold text-red-500">DELETE</span>{" "}
                    to confirm
                  </p>
                  <Input
                    value={deleteConfirmation}
                    onChange={(e) => setDeleteConfirmation(e.target.value)}
                    placeholder="Type DELETE to confirm"
                    className="h-9 text-sm bg-transparent border-zinc-200 dark:border-zinc-800 focus:border-red-500"
                  />
                </div>

                <DialogFooter className="gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteDialog(false)}
                    className="h-9 text-sm font-medium rounded-md bg-transparent border-zinc-200 dark:border-zinc-800 text-black dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    disabled={loading || deleteConfirmation !== "DELETE"}
                    className="h-9 text-sm font-medium bg-red-500 hover:bg-red-600 text-white gap-1.5 rounded-md"
                  >
                    {loading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Delete
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {/* Purchase Credits Dialog */}
        <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
          <DialogContent className="sm:max-w-[480px] bg-white dark:bg-zinc-950 text-black dark:text-white border-zinc-200 dark:border-zinc-800">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Purchase AI Credits
              </DialogTitle>
              <DialogDescription className="pt-2 text-xs text-zinc-500 dark:text-zinc-400">
                Choose a package that suits your needs. Credits don't expire and
                are used for AI-powered features.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2">
              {/* Basic package */}
              <div
                onClick={() => handlePurchaseCredits("SMALL")}
                className="group flex justify-between items-center p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-zinc-100 dark:bg-zinc-800 group-hover:bg-white dark:group-hover:bg-zinc-800">
                    <span className="text-xs font-semibold">10</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Basic</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Good for getting started
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">$1</span>
                  <div className="text-xs bg-blue-500 text-white px-1.5 py-0.5 rounded">
                    PayPal
                  </div>
                </div>
              </div>

              {/* Standard package */}
              <div
                onClick={() => handlePurchaseCredits("MEDIUM")}
                className="group relative flex justify-between items-center p-3 border-2 border-black dark:border-white rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <div className="absolute -right-1 -top-2 px-2 py-0.5 bg-black dark:bg-white text-white dark:text-black text-xs rounded-md font-medium">
                  Popular
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-black dark:bg-white text-white dark:text-black">
                    <span className="text-xs font-semibold">100</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Standard</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Perfect for regular use
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">$10</span>
                  <div className="text-xs bg-blue-500 text-white px-1.5 py-0.5 rounded">
                    PayPal
                  </div>
                </div>
              </div>

              {/* Premium package */}
              <div
                onClick={() => handlePurchaseCredits("LARGE")}
                className="group flex justify-between items-center p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-zinc-100 dark:bg-zinc-800 group-hover:bg-white dark:group-hover:bg-zinc-800">
                    <span className="text-xs font-semibold">1000</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Premium</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      For power users
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">$100</span>
                  <div className="text-xs bg-blue-500 text-white px-1.5 py-0.5 rounded">
                    PayPal
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Payments processed securely via PayPal.
            </p>
          </DialogContent>
        </Dialog>
      </div>
    </motion.div>
  );
}
