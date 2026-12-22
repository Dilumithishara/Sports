import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { z } from "zod";

const profileUpdateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  studentId: z.string().max(40).optional().nullable(),
  sport: z.string().max(40).optional().nullable(),
  phone: z.string().max(30).optional().nullable(),
  newPassword: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal("")),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [borrowCount, overdueCount, attendanceCount] = await Promise.all([
    prisma.borrowRecord.count({ where: { borrowerId: user.id } }),
    prisma.borrowRecord.count({
      where: { borrowerId: user.id, status: "OVERDUE" },
    }),
    prisma.attendanceRecord.count({
      where: { playerId: user.id, status: { in: ["PRESENT", "LATE"] } },
    }),
  ]);

  return NextResponse.json({
    user,
    stats: { borrowCount, overdueCount, attendanceCount },
  });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile data" },
      { status: 400 }
    );
  }

  const updateData: {
    name: string;
    studentId: string | null;
    sport: string | null;
    phone: string | null;
    passwordHash?: string;
  } = {
    name: parsed.data.name.trim(),
    studentId: parsed.data.studentId?.trim() || null,
    sport: parsed.data.sport?.trim() || null,
    phone: parsed.data.phone?.trim() || null,
  };

  if (parsed.data.newPassword && parsed.data.newPassword.length >= 6) {
    updateData.passwordHash = await hashPassword(parsed.data.newPassword);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: updateData,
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
      createdAt: true,
    },
  });

  return NextResponse.json({ user: updated });
}
