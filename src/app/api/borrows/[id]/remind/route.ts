import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canManageInventory } from "@/lib/constants";
import { isValidObjectId } from "@/lib/utils";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageInventory(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { error: "Active borrow record not found" },
      { status: 404 }
    );
  }
  const borrow = await prisma.borrowRecord.findUnique({
    where: { id },
    include: { equipment: true },
  });

  if (!borrow || borrow.status === "RETURNED") {
    return NextResponse.json(
      { error: "Active borrow record not found" },
      { status: 404 }
    );
  }

  await prisma.borrowRecord.update({
    where: { id },
    data: { reminderSent: true },
  });

  await prisma.notification.create({
    data: {
      userId: borrow.borrowerId,
      type: "OVERDUE_REMINDER",
      title: `Return Reminder: ${borrow.equipment.name}`,
      message: `${user.name} sent a return reminder for ${borrow.equipment.code} (due ${borrow.dueTime.toLocaleString()}).`,
      link: "/borrows",
    },
  });

  return NextResponse.json({ ok: true });
}
