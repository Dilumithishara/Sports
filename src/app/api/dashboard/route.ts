import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { syncOverdueAndRestrictions } from "@/lib/server-sync";
import { computeAttendanceSummary } from "@/lib/rules";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await syncOverdueAndRestrictions();

  const [
    equipmentList,
    activeBorrows,
    returnedBorrows,
    sessions,
    restrictedUsers,
    myAttendance,
  ] = await Promise.all([
    prisma.equipment.findMany(),
    prisma.borrowRecord.findMany({
      where: { status: { in: ["BORROWED", "OVERDUE"] } },
      include: {
        equipment: {
          select: { id: true, name: true, code: true, sport: true, imageUrl: true },
        },
        borrower: {
          select: { id: true, name: true, studentId: true, role: true },
        },
      },
      orderBy: { dueTime: "asc" },
    }),
    prisma.borrowRecord.findMany({
      where: { status: "RETURNED" },
      select: { returnCondition: true, dueTime: true, returnTime: true },
    }),
    prisma.practiceSession.findMany({
      include: {
        attendance: {
          select: { status: true, confirmed: true, selfCheckedIn: true, playerId: true },
        },
      },
      orderBy: [{ date: "desc" }, { startTime: "asc" }],
      take: 10,
    }),
    prisma.user.findMany({
      where: { borrowRestricted: true },
      select: {
        id: true,
        name: true,
        studentId: true,
        sport: true,
        restrictionReason: true,
      },
    }),
    prisma.attendanceRecord.findMany({
      where: { playerId: user.id },
      include: {
        session: {
          select: { id: true, title: true, sport: true, date: true, startTime: true },
        },
      },
      orderBy: { session: { date: "desc" } },
      take: 10,
    }),
  ]);

  const totalUnits = equipmentList.reduce((acc, e) => acc + e.quantityTotal, 0);
  const availableUnits = equipmentList.reduce(
    (acc, e) => acc + e.quantityAvailable,
    0
  );
  const repairItems = equipmentList.filter(
    (e) => e.status === "UNDER_REPAIR" || e.status === "UNAVAILABLE"
  );
  const overdueBorrows = activeBorrows.filter((b) => b.status === "OVERDUE");
  const myBorrows = activeBorrows.filter((b) => b.borrowerId === user.id);

  // Count pending self-check-ins awaiting coach/captain confirmation
  const pendingConfirmations = sessions.reduce((acc, s) => {
    const unconfirmed = s.attendance.filter(
      (a) => a.selfCheckedIn && !a.confirmed
    ).length;
    return acc + unconfirmed;
  }, 0);

  const sessionSummaries = sessions.map((s) => ({
    id: s.id,
    title: s.title,
    sport: s.sport,
    date: s.date,
    startTime: s.startTime,
    endTime: s.endTime,
    venue: s.venue,
    status: s.status,
    attendanceFinalized: s.attendanceFinalized,
    summary: computeAttendanceSummary(s.attendance),
  }));

  const conditionBreakdown = {
    GOOD: equipmentList.filter((e) => e.condition === "GOOD").length,
    MINOR_WEAR: equipmentList.filter((e) => e.condition === "MINOR_WEAR").length,
    DAMAGED: equipmentList.filter((e) => e.condition === "DAMAGED").length,
    MISSING_UNUSABLE: equipmentList.filter(
      (e) => e.condition === "MISSING_UNUSABLE"
    ).length,
  };

  const myAttendanceStats = computeAttendanceSummary(myAttendance);

  return NextResponse.json({
    user,
    stats: {
      totalItems: equipmentList.length,
      totalUnits,
      availableUnits,
      activeBorrowCount: activeBorrows.length,
      overdueCount: overdueBorrows.length,
      repairCount: repairItems.length,
      pendingConfirmations,
      restrictedCount: restrictedUsers.length,
      returnedTotal: returnedBorrows.length,
    },
    conditionBreakdown,
    overdueBorrows,
    activeBorrows: user.role === "PLAYER" ? myBorrows : activeBorrows.slice(0, 8),
    myBorrows,
    repairItems,
    restrictedUsers,
    upcomingSessions: sessionSummaries,
    myAttendance,
    myAttendanceStats,
  });
}
