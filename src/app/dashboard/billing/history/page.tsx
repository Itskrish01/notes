import { redirect } from "next/navigation";

export default function LegacyBillingHistoryPage() {
  redirect("/dashboard/billing#history");
}
