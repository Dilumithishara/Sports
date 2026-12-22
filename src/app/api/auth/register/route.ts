import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  hashPassword,
  setSessionCookie,
  signSessionToken,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration data" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    // Self-registration always defaults to PLAYER to protect elevated roles
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name.trim(),
        email,
        passwordHash,
        role: "PLAYER",
        studentId: parsed.data.studentId?.trim() || null,
        sport: parsed.data.sport?.trim() || "Volleyball",
        phone: parsed.data.phone?.trim() || null,
        avatarColor: "#059669",
      },
    });

    const token = await signSessionToken({
      userId: user.id,
      role: "PLAYER",
      email: user.email,
      name: user.name,
    });
    await setSessionCookie(token);

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          studentId: user.studentId,
          sport: user.sport,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 }
    );
  }
}
