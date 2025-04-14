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

interface ClientSettingsProps {
  initialUserData: any; // Replace with proper type
}

export default function ClientSettings({
  initialUserData,
}: ClientSettingsProps) {
  const { loading, updateProfile, deleteAccount } = useSettings();

  const [name, setName] = useState(initialUserData?.name || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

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

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      {/* Profile Card */}
      <motion.div
        className="col-span-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-background text-black dark:text-white shadow-sm"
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

      {/* Side Cards */}
      <div className="space-y-4">
        {/* Authentication Info */}
        <motion.div
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white shadow-sm"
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

        {/* AI Usage Card */}
        <motion.div
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-black dark:text-white shadow-sm"
          whileHover={{ scale: 1.001 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-black dark:text-white" />
                <h2 className="text-base font-semibold">AI Usage</h2>
              </div>
            </div>

            <div className="space-y-3">
              {initialUserData?.aiUsage &&
              initialUserData.aiUsage.length > 0 ? (
                <>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Total Tokens
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {Math.min(
                          (initialUserData.aiUsage[0].totalTokensUsed /
                            1000000) *
                            100,
                          100
                        ).toFixed(1)}
                        %
                      </p>
                    </div>
                    <div className="mb-2">
                      <p className="text-xl font-bold">
                        {initialUserData.aiUsage[0].totalTokensUsed.toLocaleString()}
                      </p>
                    </div>
                    <Progress
                      value={Math.min(
                        (initialUserData.aiUsage[0].totalTokensUsed / 1000000) *
                          100,
                        100
                      )}
                      className="h-1 bg-zinc-200 dark:bg-zinc-800"
                    />
                  </div>

                  <div className="border-t border-zinc-100 dark:border-zinc-800 pt-2 mt-2">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
                      <div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          Last activity
                        </p>
                        <p className="text-xs font-medium">
                          {format(
                            new Date(initialUserData.aiUsage[0].lastUpdated),
                            "MMM d, yyyy"
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center py-4 border border-dashed rounded border-zinc-200 dark:border-zinc-800">
                  <div className="text-center">
                    <Database className="h-4 w-4 text-zinc-400 mx-auto mb-2" />
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      No AI usage data available
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          className="rounded-lg border border-red-200 dark:border-red-900/30 bg-white dark:bg-zinc-950 text-black dark:text-white shadow-sm"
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
      </div>
    </motion.div>
  );
}
