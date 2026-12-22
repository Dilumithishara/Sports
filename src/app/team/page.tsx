import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { canManageInventory } from "@/lib/constants";
import { TeamClient } from "@/components/team/TeamClient";

export default async function TeamPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (!canManageInventory(user.role)) {
    redirect("/dashboard");
  }

  return <TeamClient user={user} />;
}
