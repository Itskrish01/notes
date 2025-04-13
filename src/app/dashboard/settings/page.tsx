"use client";

import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

export default function SettingsPage() {
  const {
    loading,
    userData,
    loadingUserData,
    fetchUserData,
    updateProfile,
    deleteAccount,
  } = useSettings();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (userData) {
      setName(userData.name || "");
    }
  }, [userData]);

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

  // Helper to format the provider name for display
  const formatProviderName = (provider: string) => {
    if (!provider) return "Email/Password";
    return provider.charAt(0).toUpperCase() + provider.slice(1);
  };

  if (loadingUserData) {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="h-5 w-5 text-primary" />
              <span>Profile Information</span>
            </CardTitle>
            <CardDescription>
              Update your profile details and how your information is displayed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <Avatar className="h-16 w-16">
                  <AvatarImage
                    src={userData?.image ?? undefined}
                    alt={userData?.name || "User"}
                  />
                  <AvatarFallback className="text-lg">
                    {userData?.name ? getInitials(userData.name) : "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{userData?.name || "User"}</h3>
                  <p className="text-sm text-muted-foreground">
                    {userData?.email}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-primary" />
                  <h3 className="font-medium">Change Password</h3>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">New Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="New password"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button
              onClick={handleProfileUpdate}
              disabled={loading || (!name && !password)}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </CardFooter>
        </Card>

        {/* Account Info Card */}
        <div className="space-y-6">
          {/* Authentication Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-primary" />
                <span>Account Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium">Authentication Provider</p>
                <div className="flex items-center mt-1">
                  <Badge variant="outline">
                    {userData?.accounts?.[0]?.provider
                      ? formatProviderName(userData.accounts[0].provider)
                      : "Email/Password"}
                  </Badge>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium">Account Created</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(userData?.createdAt), "MMMM d, yyyy")}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium">Last Updated</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(userData?.updatedAt), "MMMM d, yyyy")}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* AI Usage Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                <span>AI Usage</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {userData?.aiUsage && userData.aiUsage.length > 0 ? (
                <>
                  <div>
                    <p className="text-sm font-medium">Total Tokens Used</p>
                    <p className="text-2xl font-bold">
                      {userData.aiUsage[0].totalTokensUsed.toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium">Last AI Activity</p>
                    <p className="text-sm text-muted-foreground">
                      {format(
                        new Date(userData.aiUsage[0].lastUpdated),
                        "MMMM d, yyyy"
                      )}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No AI usage data available
                </p>
              )}
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                <span>Danger Zone</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Once you delete your account, all of your data will be
                permanently removed. This action cannot be undone.
              </p>
              <Dialog
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
              >
                <DialogTrigger asChild>
                  <Button variant="destructive">Delete Account</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="text-destructive">
                      Delete Your Account
                    </DialogTitle>
                    <DialogDescription>
                      This action will permanently delete your account and all
                      associated data, including notes, tags, and AI usage. This
                      cannot be undone.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 py-4">
                    <p className="text-sm font-medium">
                      To confirm, type <span className="font-bold">DELETE</span>{" "}
                      in the box below:
                    </p>
                    <Input
                      value={deleteConfirmation}
                      onChange={(e) => setDeleteConfirmation(e.target.value)}
                      placeholder="Type DELETE to confirm"
                      className="border-destructive/50"
                    />
                  </div>

                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setShowDeleteDialog(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleDeleteAccount}
                      disabled={loading || deleteConfirmation !== "DELETE"}
                    >
                      {loading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Delete Account
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
