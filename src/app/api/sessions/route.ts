import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canManageSessions } from "@/lib/constants";
import { sessionCreateSchema } from "@/lib/validators";
import { computeAttendanceSummary } from "@/lib/rules";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const sport = searchParams.get("sport");

  const sessions = await prisma.practiceSession.findMany({
    where: {
      ...(sport && sport !== "ALL" ? { sport } : {}),
    },
    include: {
      createdBy: { select: { id: true, name: true, role: true } },
      attendance: {
        select: {
          id: true,
          playerId: true,
          status: true,
          selfCheckedIn: true,
          confirmed: true,
        },
      },
      _count: { select: { borrowRecords: true } },
    },
    orderBy: [{ date: "desc" }, { startTime: "asc" }],
  });

  const enriched = sessions.map((s) => {
    const summary = computeAttendanceSummary(s.attendance);
    const myAttendance = s.attendance.find((a) => a.playerId === user.id) ?? null;
    return {
      ...s,
      summary,
      myAttendance,
    };
  });

  return NextResponse.json({ sessions: enriched });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageSessions(user.role)) {
    return NextResponse.json(
      { error: "Only Captains, Coaches, or Admins can schedule sessions" },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = sessionCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid session data" },
        { status: 400 }
      );
    }

    // Determine invited players: explicit list or all players/captains in that sport
    let inviteeIds = parsed.data.inviteeIds ?? [];
    if (inviteeIds.length === 0) {
      const sportTeam = await prisma.user.findMany({
        where: {
          role: { in: ["PLAYER", "CAPTAIN"] },
          ...(parsed.data.sport !== "General"
            ? { sport: parsed.data.sport }
            : {}),
        },
        select: { id: true },
      });
      inviteeIds = sportTeam.map((u) => u.id);
    }

    const session = await prisma.practiceSession.create({
      data: {
        title: parsed.data.title.trim(),
        sport: parsed.data.sport,
        date: parsed.data.date,
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime,
        venue: parsed.data.venue.trim(),
        notes: parsed.data.notes?.trim() || null,
        createdById: user.id,
        attendance: {
          create: inviteeIds.map((playerId) => ({
            playerId,
            status: "PENDING",
            confirmed: false,
          })),
        },
      },
      include: {
        attendance: true,
      },
    });

    // Notify invited players about the new practice session
    if (inviteeIds.length > 0) {
      await prisma.notification.createMany({
        data: inviteeIds.map((uid) => ({
          userId: uid,
          type: "SESSION_SCHEDULED",
          title: `New Practice: ${session.title}`,
          message: `${session.sport} at ${session.venue} on ${session.date} (${session.startTime} - ${session.endTime}).`,
          link: `/sessions/${session.id}`,
        })),
      });
    }

    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    console.error("Create session error:", err);
    return NextResponse.json(
      { error: "Failed to schedule practice session" },
      { status: 500 }
    );
  }
}
