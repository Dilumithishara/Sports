import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canManageInventory } from "@/lib/constants";
import { borrowCreateSchema } from "@/lib/validators";
import { syncOverdueAndRestrictions } from "@/lib/server-sync";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Ensure overdue statuses and alerts stay up to date on read
  await syncOverdueAndRestrictions();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const mineOnly = searchParams.get("mine") === "true";

  const borrows = await prisma.borrowRecord.findMany({
    where: {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(mineOnly || user.role === "PLAYER"
        ? { borrowerId: user.id }
        : {}),
    },
    include: {
      equipment: {
        select: {
          id: true,
          name: true,
          code: true,
          sport: true,
          location: true,
          imageUrl: true,
        },
      },
      borrower: {
        select: {
          id: true,
          name: true,
          studentId: true,
          role: true,
          sport: true,
          borrowRestricted: true,
        },
      },
      session: {
        select: { id: true, title: true, date: true, startTime: true },
      },
    },
    orderBy: [{ status: "asc" }, { dueTime: "asc" }],
  });

  return NextResponse.json({ borrows });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await syncOverdueAndRestrictions();

  try {
    const body = await req.json();
    const parsed = borrowCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid borrow request" },
        { status: 400 }
      );
    }

    // Captains/Coaches/Admins can log a borrow for another player; Players borrow for themselves
    const targetBorrowerId =
      parsed.data.borrowerId && canManageInventory(user.role)
        ? parsed.data.borrowerId
        : user.id;

    const borrower = await prisma.user.findUnique({
      where: { id: targetBorrowerId },
      select: {
        id: true,
        name: true,
        borrowRestricted: true,
        restrictionReason: true,
      },
    });

    if (!borrower) {
      return NextResponse.json({ error: "Borrower not found" }, { status: 404 });
    }

    if (borrower.borrowRestricted) {
      return NextResponse.json(
        {
          error:
            borrower.restrictionReason ||
            "Borrowing is temporarily restricted until overdue items are cleared.",
        },
        { status: 403 }
      );
    }

    const equipment = await prisma.equipment.findUnique({
      where: { id: parsed.data.equipmentId },
    });

    if (!equipment) {
      return NextResponse.json(
        { error: "Equipment item not found" },
        { status: 404 }
      );
    }

    if (
      equipment.status === "UNDER_REPAIR" ||
      equipment.status === "UNAVAILABLE"
    ) {
      return NextResponse.json(
        {
          error: `This item is currently ${equipment.status.replace("_", " ").toLowerCase()} and cannot be borrowed.`,
        },
        { status: 400 }
      );
    }

    if (equipment.quantityAvailable < parsed.data.quantity) {
      return NextResponse.json(
        {
          error: `Only ${equipment.quantityAvailable} unit(s) available right now.`,
        },
        { status: 400 }
      );
    }

    const dueDate = new Date(parsed.data.dueTime);
    if (Number.isNaN(dueDate.getTime()) || dueDate <= new Date()) {
      return NextResponse.json(
        { error: "Return deadline must be in the future." },
        { status: 400 }
      );
    }

    const nextAvailable = equipment.quantityAvailable - parsed.data.quantity;

    // Sequential writes ensure compatibility with both MongoDB Atlas and standalone MongoDB
    const record = await prisma.borrowRecord.create({
      data: {
        equipmentId: equipment.id,
        borrowerId: borrower.id,
        sessionId: parsed.data.sessionId || null,
        quantity: parsed.data.quantity,
        purpose: parsed.data.purpose?.trim() || null,
        dueTime: dueDate,
        status: "BORROWED",
        approvedById: canManageInventory(user.role) ? user.id : null,
      },
      include: {
        equipment: true,
        borrower: { select: { id: true, name: true, studentId: true } },
      },
    });

    await prisma.equipment.update({
      where: { id: equipment.id },
      data: {
        quantityAvailable: nextAvailable,
        status: nextAvailable === 0 ? "BORROWED" : "AVAILABLE",
      },
    });

    return NextResponse.json({ borrow: record }, { status: 201 });
  } catch (err) {
    console.error("Create borrow error:", err);
    return NextResponse.json(
      { error: "Failed to log borrow" },
      { status: 500 }
    );
  }
}
