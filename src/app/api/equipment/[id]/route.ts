import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canManageInventory } from "@/lib/constants";
import { equipmentUpdateSchema } from "@/lib/validators";
import { isValidObjectId } from "@/lib/utils";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: "Equipment not found" }, { status: 404 });
  }
  const item = await prisma.equipment.findUnique({
    where: { id },
    include: {
      borrowRecords: {
        include: {
          borrower: { select: { id: true, name: true, studentId: true } },
        },
        orderBy: { borrowTime: "desc" },
        take: 15,
      },
    },
  });

  if (!item) {
    return NextResponse.json({ error: "Equipment not found" }, { status: 404 });
  }

  return NextResponse.json({ equipment: item });
}

export async function PATCH(
  req: Request,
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
  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Equipment not found" }, { status: 404 });
  }

  const body = await req.json();

  // Quick repair resolution action for Equipment Managers/Coaches
  if (body.action === "mark_repaired") {
    const activeBorrowed = await prisma.borrowRecord.aggregate({
      where: { equipmentId: id, status: { in: ["BORROWED", "OVERDUE"] } },
      _sum: { quantity: true },
    });
    const outQty = activeBorrowed._sum.quantity ?? 0;
    const restoredAvailable = Math.max(0, existing.quantityTotal - outQty);

    const repaired = await prisma.equipment.update({
      where: { id },
      data: {
        condition: "GOOD",
        status: restoredAvailable > 0 ? "AVAILABLE" : "BORROWED",
        quantityAvailable: restoredAvailable,
        notes: body.notes ?? existing.notes,
      },
    });
    return NextResponse.json({ equipment: repaired });
  }

  const parsed = equipmentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update" },
      { status: 400 }
    );
  }

  const updated = await prisma.equipment.update({
    where: { id },
    data: {
      ...parsed.data,
    },
  });

  return NextResponse.json({ equipment: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN" && user.role !== "COACH") {
    return NextResponse.json(
      { error: "Only Coaches or Equipment Managers can remove items" },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const activeCount = await prisma.borrowRecord.count({
    where: { equipmentId: id, status: { in: ["BORROWED", "OVERDUE"] } },
  });
  if (activeCount > 0) {
    return NextResponse.json(
      { error: "Cannot delete equipment with active borrows" },
      { status: 400 }
    );
  }

  await prisma.equipment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
