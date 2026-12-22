import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canManageSessions } from "@/lib/constants";
import { attendanceBatchSchema } from "@/lib/validators";
import { computeAttendanceSummary } from "@/lib/rules";
import { isValidObjectId } from "@/lib/utils";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: sessionId } = await context.params;
  if (!isValidObjectId(sessionId)) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }
  const session = await prisma.practiceSession.findUnique({
    where: { id: sessionId },
  });
  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const body = await req.json();

  // Player self-check-in requires coach/captain confirmation to remain tamper-resistant
  if (body.action === "self_check_in") {
    if (session.attendanceFinalized) {
      return NextResponse.json(
        { error: "Attendance for this session is already finalized" },
        { status: 400 }
      );
    }

    const record = await prisma.attendanceRecord.upsert({
      where: {
        sessionId_playerId: { sessionId, playerId: user.id },
      },
      update: {
        status: body.status === "LATE" ? "LATE" : "PRESENT",
        selfCheckedIn: true,
        selfCheckInAt: new Date(),
        confirmed: false,
        note: body.note?.trim() || "Self check-in submitted",
      },
      create: {
        sessionId,
        playerId: user.id,
        status: body.status === "LATE" ? "LATE" : "PRESENT",
        selfCheckedIn: true,
        selfCheckInAt: new Date(),
        confirmed: false,
        note: body.note?.trim() || "Self check-in submitted",
      },
    });

    return NextResponse.json({ record });
  }

  // Coach / Captain / Admin marking, confirming, and finalizing attendance
  if (!canManageSessions(user.role)) {
    return NextResponse.json(
      { error: "Only Coaches, Captains, or Admins can confirm attendance" },
      { status: 403 }
    );
  }

  const parsed = attendanceBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid attendance payload" },
      { status: 400 }
    );
  }

  if (parsed.data.records && parsed.data.records.length > 0) {
    for (const item of parsed.data.records) {
      await prisma.attendanceRecord.upsert({
        where: {
          sessionId_playerId: { sessionId, playerId: item.playerId },
        },
        update: {
          status: item.status,
          confirmed: item.confirmed ?? true,
          confirmedById: user.id,
          ...(item.note !== undefined ? { note: item.note } : {}),
        },
        create: {
          sessionId,
          playerId: item.playerId,
          status: item.status,
          confirmed: item.confirmed ?? true,
          confirmedById: user.id,
          note: item.note ?? null,
        },
      });
    }
  }

  if (parsed.data.finalize) {
    await prisma.practiceSession.update({
      where: { id: sessionId },
      data: {
        attendanceFinalized: true,
        status: "COMPLETED",
      },
    });
  }

  const updatedRecords = await prisma.attendanceRecord.findMany({
    where: { sessionId },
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
  });

  return NextResponse.json({
    records: updatedRecords,
    summary: computeAttendanceSummary(updatedRecords),
  });
}
