import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SessionsClient } from "@/components/sessions/SessionsClient";

export default async function SessionsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return <SessionsClient user={user} />;
}
