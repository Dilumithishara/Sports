import type { EquipmentCondition, EquipmentStatus } from "./constants";

// Determine if an active borrow has passed its due deadline
export function isBorrowOverdue(
  dueTime: Date | string,
  status: string,
  now: Date = new Date()
): boolean {
  if (status === "RETURNED") return false;
  const due = typeof dueTime === "string" ? new Date(dueTime) : dueTime;
  return now.getTime() > due.getTime();
}

// Compute updated equipment stock, condition, and availability upon return
export function computeEquipmentUpdateOnReturn(params: {
  quantityTotal: number;
  quantityAvailable: number;
  returnedQuantity: number;
  currentCondition: string;
  returnCondition: EquipmentCondition;
}): {
  quantityAvailable: number;
  condition: EquipmentCondition;
  status: EquipmentStatus;
  needsManagerFollowUp: boolean;
} {
  const {
    quantityTotal,
    quantityAvailable,
    returnedQuantity,
    returnCondition,
  } = params;

  // Damaged or missing items are withheld from borrowable stock until repaired/replaced
  if (returnCondition === "DAMAGED") {
    return {
      quantityAvailable: Math.max(0, quantityAvailable),
      condition: "DAMAGED",
      status: "UNDER_REPAIR",
      needsManagerFollowUp: true,
    };
  }

  if (returnCondition === "MISSING_UNUSABLE") {
    return {
      quantityAvailable: Math.max(0, quantityAvailable),
      condition: "MISSING_UNUSABLE",
      status: "UNAVAILABLE",
      needsManagerFollowUp: true,
    };
  }

  const nextAvailable = Math.min(
    quantityTotal,
    quantityAvailable + returnedQuantity
  );

  return {
    quantityAvailable: nextAvailable,
    condition: returnCondition,
    status: nextAvailable > 0 ? "AVAILABLE" : "BORROWED",
    needsManagerFollowUp: false,
  };
}

// Proposal rule: unresolved overdue items or >=2 late returns trigger borrow restriction
export function shouldRestrictBorrower(params: {
  activeOverdueCount: number;
  historicalLateCount: number;
}): { restricted: boolean; reason: string | null } {
  if (params.activeOverdueCount > 0) {
    return {
      restricted: true,
      reason: `Blocked due to ${params.activeOverdueCount} unresolved overdue equipment item(s). Return overdue gear and request clearance from a Coach, Captain, or Equipment Manager.`,
    };
  }
  if (params.historicalLateCount >= 2) {
    return {
      restricted: true,
      reason: `Temporarily restricted after ${params.historicalLateCount} late returns. Request clearance from a Coach, Captain, or Equipment Manager.`,
    };
  }
  return { restricted: false, reason: null };
}

// Summarize session attendance metrics for dashboards and reports
export function computeAttendanceSummary(
  records: Array<{ status: string; confirmed: boolean; selfCheckedIn?: boolean }>
) {
  let present = 0;
  let late = 0;
  let absent = 0;
  let excused = 0;
  let pending = 0;
  let unconfirmedCheckIns = 0;

  for (const r of records) {
    if (r.selfCheckedIn && !r.confirmed) {
      unconfirmedCheckIns += 1;
    }
    switch (r.status) {
      case "PRESENT":
        present += 1;
        break;
      case "LATE":
        late += 1;
        break;
      case "ABSENT":
        absent += 1;
        break;
      case "EXCUSED":
        excused += 1;
        break;
      default:
        pending += 1;
        break;
    }
  }

  const total = records.length;
  const attended = present + late;
  const attendanceRate = total > 0 ? Math.round((attended / total) * 100) : 0;

  return {
    total,
    present,
    late,
    absent,
    excused,
    pending,
    unconfirmedCheckIns,
    attendanceRate,
  };
}
