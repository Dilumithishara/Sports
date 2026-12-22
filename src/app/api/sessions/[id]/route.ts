import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canManageSessions } from "@/lib/constants";
import { computeAttendanceSummary } from "@/lib/rules";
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
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  const session = await prisma.practiceSession.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, role: true } },
      attendance: {
        include: {
          player: {
            select: {
              id: true,
              name: true,
              studentId: true,
              role: true,
              sport: true,
              avatarColor: true,
            },
          },
          confirmedBy: { select: { id: true, name: true } },
        },
        orderBy: { player: { name: "asc" } },
      },
      borrowRecords: {
        include: {
          equipment: { select: { id: true, name: true, code: true } },
          borrower: { select: { id: true, name: true, studentId: true } },
        },
      },
    },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  return NextResponse.json({
    session,
    summary: computeAttendanceSummary(session.attendance),
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageSessions(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();

  const updated = await prisma.practiceSession.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...(body.title ? { title: body.title } : {}),
      ...(body.venue ? { venue: body.venue } : {}),
      ...(body.notes !== undefined ? { notes: body.notes } : {}),
    },
  });

  return NextResponse.json({ session: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageSessions(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  await prisma.practiceSession.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
