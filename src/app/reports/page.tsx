import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canManageInventory } from "@/lib/constants";
import { ReportsClient } from "@/components/reports/ReportsClient";

export default async function ReportsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!canManageInventory(user.role)) {
    redirect("/dashboard");
  }

  return <ReportsClient user={user} />;
}
