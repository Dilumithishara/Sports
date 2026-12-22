import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canManageInventory, getDefaultGearImage } from "@/lib/constants";
import { equipmentCreateSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const sport = searchParams.get("sport");
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim();

  const items = await prisma.equipment.findMany({
    where: {
      ...(sport && sport !== "ALL" ? { sport } : {}),
      ...(status && status !== "ALL" ? { status } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { code: { contains: q, mode: "insensitive" } },
              { location: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      _count: {
        select: {
          borrowRecords: { where: { status: { in: ["BORROWED", "OVERDUE"] } } },
        },
      },
    },
    orderBy: [{ sport: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ equipment: items });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageInventory(user.role)) {
    return NextResponse.json(
      { error: "Only Captains, Coaches, or Equipment Managers can add gear" },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = equipmentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid equipment data" },
        { status: 400 }
      );
    }

    const existingCode = await prisma.equipment.findUnique({
      where: { code: parsed.data.code },
    });
    if (existingCode) {
      return NextResponse.json(
        { error: `Asset code ${parsed.data.code} already exists` },
        { status: 409 }
      );
    }

    const imageUrl =
      parsed.data.imageUrl?.trim() ||
      getDefaultGearImage(parsed.data.sport, parsed.data.category);

    const item = await prisma.equipment.create({
      data: {
        name: parsed.data.name.trim(),
        code: parsed.data.code.trim().toUpperCase(),
        sport: parsed.data.sport,
        category: parsed.data.category,
        quantityTotal: parsed.data.quantityTotal,
        quantityAvailable: parsed.data.quantityTotal,
        condition: parsed.data.condition,
        status: parsed.data.status,
        location: parsed.data.location.trim(),
        imageUrl,
        notes: parsed.data.notes?.trim() || null,
      },
    });

    return NextResponse.json({ equipment: item }, { status: 201 });
  } catch (err) {
    console.error("Create equipment error:", err);
    return NextResponse.json(
      { error: "Failed to add equipment" },
      { status: 500 }
    );
  }
}
