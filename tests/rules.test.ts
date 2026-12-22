import { describe, expect, it } from "vitest";
import {
  computeAttendanceSummary,
  computeEquipmentUpdateOnReturn,
  isBorrowOverdue,
  shouldRestrictBorrower,
} from "@/lib/rules";
import { canClearRestrictions, canManageInventory } from "@/lib/constants";

describe("CampusGear Borrow & Return Business Rules", () => {
  it("flags active borrow as overdue when dueTime has passed", () => {
    const pastDue = new Date("2026-11-01T10:00:00Z");
    const now = new Date("2026-11-01T10:30:00Z");
    expect(isBorrowOverdue(pastDue, "BORROWED", now)).toBe(true);
    expect(isBorrowOverdue(pastDue, "RETURNED", now)).toBe(false);
  });

  it("restores stock when returned in GOOD or MINOR_WEAR condition", () => {
    const res = computeEquipmentUpdateOnReturn({
      quantityTotal: 10,
      quantityAvailable: 7,
      returnedQuantity: 2,
      currentCondition: "GOOD",
      returnCondition: "MINOR_WEAR",
    });

    expect(res.quantityAvailable).toBe(9);
    expect(res.condition).toBe("MINOR_WEAR");
    expect(res.status).toBe("AVAILABLE");
    expect(res.needsManagerFollowUp).toBe(false);
  });

  it("marks equipment UNDER_REPAIR and withholds damaged units on DAMAGED return", () => {
    const res = computeEquipmentUpdateOnReturn({
      quantityTotal: 6,
      quantityAvailable: 4,
      returnedQuantity: 2,
      currentCondition: "GOOD",
      returnCondition: "DAMAGED",
    });

    expect(res.quantityAvailable).toBe(4);
    expect(res.status).toBe("UNDER_REPAIR");
    expect(res.needsManagerFollowUp).toBe(true);
  });

  it("marks equipment UNAVAILABLE when returned as MISSING_UNUSABLE", () => {
    const res = computeEquipmentUpdateOnReturn({
      quantityTotal: 4,
      quantityAvailable: 3,
      returnedQuantity: 1,
      currentCondition: "GOOD",
      returnCondition: "MISSING_UNUSABLE",
    });

    expect(res.status).toBe("UNAVAILABLE");
    expect(res.needsManagerFollowUp).toBe(true);
  });

  it("enforces borrow restriction on unresolved overdue or >=2 late returns", () => {
    expect(
      shouldRestrictBorrower({ activeOverdueCount: 1, historicalLateCount: 0 })
        .restricted
    ).toBe(true);
    expect(
      shouldRestrictBorrower({ activeOverdueCount: 0, historicalLateCount: 2 })
        .restricted
    ).toBe(true);
    expect(
      shouldRestrictBorrower({ activeOverdueCount: 0, historicalLateCount: 1 })
        .restricted
    ).toBe(false);
  });
});

describe("CampusGear Attendance & Role Guards", () => {
  it("computes attendance summary including unconfirmed self check-ins", () => {
    const summary = computeAttendanceSummary([
      { status: "PRESENT", confirmed: true, selfCheckedIn: false },
      { status: "PRESENT", confirmed: false, selfCheckedIn: true },
      { status: "LATE", confirmed: true, selfCheckedIn: true },
      { status: "ABSENT", confirmed: true, selfCheckedIn: false },
    ]);

    expect(summary.total).toBe(4);
    expect(summary.present).toBe(2);
    expect(summary.late).toBe(1);
    expect(summary.absent).toBe(1);
    expect(summary.unconfirmedCheckIns).toBe(1);
    expect(summary.attendanceRate).toBe(75);
  });

  it("enforces role permissions for inventory and restriction clearance", () => {
    expect(canManageInventory("PLAYER")).toBe(false);
    expect(canManageInventory("CAPTAIN")).toBe(true);
    expect(canManageInventory("COACH")).toBe(true);
    expect(canManageInventory("ADMIN")).toBe(true);
    expect(canClearRestrictions("PLAYER")).toBe(false);
    expect(canClearRestrictions("COACH")).toBe(true);
  });
});
