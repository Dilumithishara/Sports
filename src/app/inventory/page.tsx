import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { InventoryClient } from "@/components/inventory/InventoryClient";

export default async function InventoryPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return <InventoryClient user={user} />;
}
