import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signOut } from "next-auth/react";

export function useSettings() {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const router = useRouter();

  // Fetch user data including AI usage
  const fetchUserData = async () => {
    try {
      setLoadingUserData(true);
      const response = await fetch("/api/user");

      if (!response.ok) {
        throw new Error("Failed to fetch user data");
      }

      const data = await response.json();
      setUserData(data);
      return data;
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast.error("Could not fetch user data");
      return null;
    } finally {
      setLoadingUserData(false);
    }
  };

  // Update user profile
  const updateProfile = async ({
    name,
    password,
  }: {
    name?: string;
    password?: string;
  }) => {
    try {
      setLoading(true);
      const response = await fetch("/api/user/update", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          password,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update profile");
      }

      const data = await response.json();
      toast.success("Profile updated successfully");

      // Refresh the user data
      await fetchUserData();

      return data;
    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast.error(error.message || "Could not update profile");
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Delete user account
  const deleteAccount = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/user/delete", {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete account");
      }

      toast.success("Account deleted successfully");

      // Sign out the user
      await signOut({ redirect: false });

      // Redirect to login page
      router.push("/login");

      return true;
    } catch (error: any) {
      console.error("Error deleting account:", error);
      toast.error(error.message || "Could not delete account");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    userData,
    loadingUserData,
    fetchUserData,
    updateProfile,
    deleteAccount,
  };
}
