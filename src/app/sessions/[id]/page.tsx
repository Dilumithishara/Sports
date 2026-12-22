import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SessionDetailClient } from "@/components/sessions/SessionDetailClient";

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  return <SessionDetailClient user={user} sessionId={id} />;
}
