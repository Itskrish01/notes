import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const user = await getCurrentUser();

  // Redirect to dashboard for logged in users, or login for guests
  if (user) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}
