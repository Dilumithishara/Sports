"use client";

import { ROLE_LABELS, type UserRole } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    ADMIN: "bg-slate-900 text-white",
    COACH: "bg-emerald-100 text-emerald-800 border border-emerald-200",
    CAPTAIN: "bg-sky-100 text-sky-800 border border-sky-200",
    PLAYER: "bg-violet-100 text-violet-800 border border-violet-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        styles[role] || "bg-slate-100 text-slate-700"
      )}
    >
      {ROLE_LABELS[role as UserRole] || role}
    </span>
  );
}

export function EquipmentStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    AVAILABLE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    BORROWED: "bg-amber-50 text-amber-700 border-amber-200",
    UNDER_REPAIR: "bg-rose-50 text-rose-700 border-rose-200",
    UNAVAILABLE: "bg-slate-100 text-slate-700 border-slate-300",
  };
  const labels: Record<string, string> = {
    AVAILABLE: "Available",
    BORROWED: "All Checked Out",
    UNDER_REPAIR: "Under Repair",
    UNAVAILABLE: "Unavailable",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      )}
    >
      {labels[status] || status}
    </span>
  );
}

export function ConditionBadge({ condition }: { condition: string }) {
  const styles: Record<string, string> = {
    GOOD: "bg-emerald-50 text-emerald-700",
    MINOR_WEAR: "bg-amber-50 text-amber-700",
    DAMAGED: "bg-rose-100 text-rose-800",
    MISSING_UNUSABLE: "bg-slate-800 text-white",
  };
  const labels: Record<string, string> = {
    GOOD: "Good",
    MINOR_WEAR: "Minor Wear",
    DAMAGED: "Damaged",
    MISSING_UNUSABLE: "Missing / Unusable",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
        styles[condition] || "bg-slate-100 text-slate-700"
      )}
    >
      {labels[condition] || condition}
    </span>
  );
}

export function BorrowStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    BORROWED: "bg-sky-50 text-sky-700 border-sky-200",
    OVERDUE: "bg-rose-100 text-rose-800 border-rose-300 animate-pulse",
    RETURNED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  const labels: Record<string, string> = {
    BORROWED: "Borrowed",
    OVERDUE: "Overdue",
    RETURNED: "Returned",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      )}
    >
      {labels[status] || status}
    </span>
  );
}

export function AttendanceStatusBadge({
  status,
  confirmed,
}: {
  status: string;
  confirmed?: boolean;
}) {
  const styles: Record<string, string> = {
    PRESENT: "bg-emerald-50 text-emerald-700 border-emerald-200",
    LATE: "bg-amber-50 text-amber-700 border-amber-200",
    ABSENT: "bg-rose-50 text-rose-700 border-rose-200",
    EXCUSED: "bg-sky-50 text-sky-700 border-sky-200",
    PENDING: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      )}
    >
      {status}
      {confirmed === false && status !== "PENDING" && (
        <span className="text-[10px] opacity-75">(Unconfirmed)</span>
      )}
    </span>
  );
}
