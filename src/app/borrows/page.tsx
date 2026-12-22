import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { BorrowsClient } from "@/components/borrows/BorrowsClient";

export default async function BorrowsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return <BorrowsClient user={user} />;
}
