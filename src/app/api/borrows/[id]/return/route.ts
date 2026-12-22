import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canManageInventory } from "@/lib/constants";
import { borrowReturnSchema } from "@/lib/validators";
import { computeEquipmentUpdateOnReturn } from "@/lib/rules";
import { notifyRoles } from "@/lib/server-sync";
import { isValidObjectId } from "@/lib/utils";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json(
      { error: "Borrow record not found" },
      { status: 404 }
    );
  }
  const borrow = await prisma.borrowRecord.findUnique({
    where: { id },
    include: {
      equipment: true,
      borrower: { select: { id: true, name: true, studentId: true } },
    },
  });

  if (!borrow) {
    return NextResponse.json(
      { error: "Borrow record not found" },
      { status: 404 }
    );
  }

  if (borrow.borrowerId !== user.id && !canManageInventory(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (borrow.status === "RETURNED") {
    return NextResponse.json(
      { error: "This item has already been returned" },
      { status: 400 }
    );
  }

  const body = await req.json();
  const parsed = borrowReturnSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid return payload" },
      { status: 400 }
    );
  }

  const equipUpdate = computeEquipmentUpdateOnReturn({
    quantityTotal: borrow.equipment.quantityTotal,
    quantityAvailable: borrow.equipment.quantityAvailable,
    returnedQuantity: borrow.quantity,
    currentCondition: borrow.equipment.condition,
    returnCondition: parsed.data.returnCondition,
  });

  const now = new Date();
  const updatedBorrow = await prisma.borrowRecord.update({
    where: { id },
    data: {
      status: "RETURNED",
      returnTime: now,
      returnCondition: parsed.data.returnCondition,
      conditionNotes: parsed.data.conditionNotes?.trim() || null,
      photoUrl: parsed.data.photoUrl || null,
      returnedById: user.id,
    },
    include: {
      equipment: true,
      borrower: { select: { id: true, name: true, studentId: true } },
    },
  });

  await prisma.equipment.update({
    where: { id: borrow.equipmentId },
    data: {
      quantityAvailable: equipUpdate.quantityAvailable,
      condition: equipUpdate.condition,
      status: equipUpdate.status,
    },
  });

  // Surface damage or missing/unusable returns to Coaches and Equipment Managers
  if (equipUpdate.needsManagerFollowUp) {
    await notifyRoles({
      roles: ["COACH", "ADMIN"],
      type: "DAMAGE_ALERT",
      title: `Condition Alert (${parsed.data.returnCondition}): ${borrow.equipment.name}`,
      message: `${borrow.borrower.name} returned ${borrow.equipment.code} as ${parsed.data.returnCondition}. Notes: ${parsed.data.conditionNotes || "None provided"}. Status updated to ${equipUpdate.status}.`,
      link: "/inventory",
    });
  }

  return NextResponse.json({
    borrow: updatedBorrow,
    equipmentStatus: equipUpdate.status,
  });
}
