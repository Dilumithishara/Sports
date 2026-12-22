import { describe, expect, it } from "vitest";
import {
  borrowCreateSchema,
  borrowReturnSchema,
  equipmentCreateSchema,
  sessionCreateSchema,
} from "@/lib/validators";

describe("CampusGear Input Validators", () => {
  it("validates equipment creation and uppercases asset code", () => {
    const parsed = equipmentCreateSchema.parse({
      name: "Match Volleyball",
      code: "vb-101",
      sport: "Volleyball",
      category: "Balls",
      quantityTotal: 6,
      location: "Indoor Locker A",
    });
    expect(parsed.code).toBe("VB-101");
    expect(parsed.quantityTotal).toBe(6);
  });

  it("rejects invalid borrow quantities", () => {
    const res = borrowCreateSchema.safeParse({
      equipmentId: "eq-1",
      quantity: 0,
      dueTime: new Date().toISOString(),
    });
    expect(res.success).toBe(false);
  });

  it("accepts valid return condition inspection payload", () => {
    const res = borrowReturnSchema.safeParse({
      returnCondition: "DAMAGED",
      conditionNotes: "Split seam on ball",
    });
    expect(res.success).toBe(true);
  });

  it("validates YYYY-MM-DD date format for practice sessions", () => {
    const ok = sessionCreateSchema.safeParse({
      title: "Morning Cricket Nets",
      sport: "Cricket",
      date: "2026-11-10",
      startTime: "06:30",
      endTime: "08:30",
      venue: "Main Cricket Ground",
    });
    const bad = sessionCreateSchema.safeParse({
      title: "Morning Cricket Nets",
      sport: "Cricket",
      date: "10/11/2026",
      startTime: "06:30",
      endTime: "08:30",
      venue: "Main Cricket Ground",
    });
    expect(ok.success).toBe(true);
    expect(bad.success).toBe(false);
  });
});
