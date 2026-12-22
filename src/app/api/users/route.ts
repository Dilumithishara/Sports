import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canClearRestrictions, ROLES } from "@/lib/constants";

export async function GET(req: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const sport = searchParams.get("sport");
  const role = searchParams.get("role");

  const users = await prisma.user.findMany({
    where: {
      ...(sport && sport !== "ALL" ? { sport } : {}),
      ...(role && role !== "ALL" ? { role } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      studentId: true,
      sport: true,
      phone: true,
      avatarColor: true,
      borrowRestricted: true,
      restrictionReason: true,
    },
    orderBy: [{ role: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ users });
}

export async function PATCH(req: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { userId, action, role, sport } = body as {
    userId?: string;
    action?: string;
    role?: string;
    sport?: string;
  };

  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  if (action === "clear_restriction") {
    if (!canClearRestrictions(currentUser.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Ensure user has no unresolved overdue items before clearing
    const activeOverdue = await prisma.borrowRecord.count({
      where: { borrowerId: userId, status: "OVERDUE" },
    });
    if (activeOverdue > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot clear restriction while overdue equipment is still unreturned.",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { borrowRestricted: false, restrictionReason: null },
      select: { id: true, name: true, borrowRestricted: true },
    });

    await prisma.notification.create({
      data: {
        userId,
        type: "RESTRICTION_NOTICE",
        title: "Borrow Restriction Cleared",
        message: `Your borrowing privileges have been restored by ${currentUser.name}.`,
        link: "/inventory",
      },
    });

    return NextResponse.json({ user: updated });
  }

  if (action === "update_role") {
    if (currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only Equipment Managers/Admins can change roles" },
        { status: 403 }
      );
    }
    if (!role || !ROLES.includes(role as (typeof ROLES)[number])) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { role, ...(sport ? { sport } : {}) },
      select: { id: true, name: true, role: true, sport: true },
    });
    return NextResponse.json({ user: updated });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
