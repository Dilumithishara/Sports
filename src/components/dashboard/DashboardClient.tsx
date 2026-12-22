"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Package,
  Wrench,
} from "lucide-react";
import { AppShell, type ShellUser } from "@/components/layout/AppShell";
import {
  AttendanceStatusBadge,
  BorrowStatusBadge,
} from "@/components/ui/Badges";
import {
  ReturnModal,
  type ReturnTargetBorrow,
} from "@/components/borrows/ReturnModal";
import { SafePhoto } from "@/components/ui/SafePhoto";
import { canManageInventory, ROLE_LABELS, type UserRole } from "@/lib/constants";
import { formatShortDate, getRelativeDueLabel } from "@/lib/utils";

interface DashboardData {
  user: ShellUser;
  stats: {
    totalItems: number;
    totalUnits: number;
    availableUnits: number;
    activeBorrowCount: number;
    overdueCount: number;
    repairCount: number;
    pendingConfirmations: number;
  };
  overdueBorrows: Array<{
    id: string;
    quantity: number;
    dueTime: string;
    status: string;
    equipment: { id: string; name: string; code: string; imageUrl: string };
    borrower: { id: string; name: string; studentId?: string | null };
  }>;
  activeBorrows: Array<{
    id: string;
    quantity: number;
    dueTime: string;
    status: string;
    equipment: { id: string; name: string; code: string; imageUrl: string };
    borrower: { id: string; name: string; studentId?: string | null };
  }>;
  repairItems: Array<{
    id: string;
    name: string;
    code: string;
    condition: string;
  }>;
  upcomingSessions: Array<{
    id: string;
    title: string;
    sport: string;
    date: string;
    startTime: string;
    venue: string;
    summary: {
      total: number;
      present: number;
      late: number;
      unconfirmedCheckIns: number;
      attendanceRate: number;
    };
  }>;
  myAttendance: Array<{
    id: string;
    status: string;
    confirmed: boolean;
    session: {
      id: string;
      title: string;
      date: string;
      startTime: string;
    };
  }>;
  myAttendanceStats: {
    total: number;
    present: number;
    late: number;
    attendanceRate: number;
  };
}

export function DashboardClient({ initialUser }: { initialUser: ShellUser }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [returnTarget, setReturnTarget] = useState<ReturnTargetBorrow | null>(
    null
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const isStaff = canManageInventory(initialUser.role);

  async function loadDashboard() {
    setLoading(true);
    const res = await fetch("/api/dashboard", { cache: "no-store" });
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function sendReminder(borrowId: string) {
    const res = await fetch(`/api/borrows/${borrowId}/remind`, {
      method: "POST",
    });
    if (res.ok) {
      setFeedback("Reminder sent to borrower.");
    }
  }

  async function markRepaired(equipmentId: string) {
    const res = await fetch(`/api/equipment/${equipmentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_repaired" }),
    });
    if (res.ok) {
      setFeedback("Equipment marked repaired and available.");
      loadDashboard();
    }
  }

  const liveUser = data?.user || initialUser;

  return (
    <AppShell user={liveUser}>
      {/* Clean Web Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
            {ROLE_LABELS[liveUser.role as UserRole] || liveUser.role}
          </p>
          <h1 className="mt-0.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {liveUser.name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/inventory" className="btn-primary">
            <Package className="h-4 w-4" />
            {isStaff ? "Manage Equipment" : "Borrow Equipment"}
          </Link>
          <Link href="/sessions" className="btn-secondary">
            <CalendarDays className="h-4 w-4" />
            Practice Schedule
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
          <span>{feedback}</span>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading || !data ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : (
        <>
          {/* Clean 4-Metric Row */}
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase">
                  Available Gear
                </span>
                <Package className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {data.stats.availableUnits}
                <span className="ml-1 text-sm font-medium text-slate-400">
                  / {data.stats.totalUnits}
                </span>
              </p>
            </div>

            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase">
                  {isStaff ? "Checked Out" : "My Borrows"}
                </span>
                <Clock className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {isStaff
                  ? data.stats.activeBorrowCount
                  : data.activeBorrows.length}
              </p>
            </div>

            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase">Overdue</span>
                <AlertTriangle className="h-4 w-4 text-rose-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-rose-600">
                {isStaff
                  ? data.stats.overdueCount
                  : data.activeBorrows.filter((b) => b.status === "OVERDUE")
                      .length}
              </p>
            </div>

            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase">
                  {isStaff ? "Under Repair" : "Attendance"}
                </span>
                {isStaff ? (
                  <Wrench className="h-4 w-4 text-amber-600" />
                ) : (
                  <ClipboardCheck className="h-4 w-4 text-emerald-600" />
                )}
              </div>
              <p className="mt-2 text-2xl font-black text-slate-900">
                {isStaff
                  ? data.stats.repairCount
                  : `${data.myAttendanceStats.attendanceRate}%`}
              </p>
            </div>
          </div>

          {/* Concise Attention Required Strip (Only when overdue/repair items exist) */}
          {isStaff &&
            (data.overdueBorrows.length > 0 || data.repairItems.length > 0) && (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
                <h2 className="text-sm font-bold text-slate-900">
                  Attention Required
                </h2>
                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  {data.overdueBorrows.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-white px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {b.equipment.name}
                        </p>
                        <p className="text-xs text-rose-600">
                          {b.borrower.name} •{" "}
                          {getRelativeDueLabel(b.dueTime, b.status)}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          onClick={() => sendReminder(b.id)}
                          className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
                        >
                          <BellRing className="h-3.5 w-3.5" />
                          Remind
                        </button>
                        <button
                          onClick={() => setReturnTarget(b)}
                          className="btn-primary min-h-[36px] px-3 py-1 text-xs"
                        >
                          Return
                        </button>
                      </div>
                    </div>
                  ))}

                  {data.repairItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-white px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-amber-700">
                          {item.code} • Under Repair
                        </p>
                      </div>
                      <button
                        onClick={() => markRepaired(item.id)}
                        className="btn-primary min-h-[36px] shrink-0 px-3 py-1 text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Fixed
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Clean 2-Column Main Content */}
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Practice Sessions */}
            <section className="card-surface p-5 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Practice Sessions
                </h2>
                <Link
                  href="/sessions"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {data.upcomingSessions.slice(0, 4).map((s) => (
                  <Link
                    key={s.id}
                    href={`/sessions/${s.id}`}
                    className="flex items-center justify-between gap-4 py-3.5 transition hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {s.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {s.sport} • {formatShortDate(s.date)} at {s.startTime} •{" "}
                        {s.venue}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="text-sm font-extrabold text-emerald-700">
                        {s.summary.attendanceRate}%
                      </span>
                      {s.summary.unconfirmedCheckIns > 0 && isStaff && (
                        <p className="text-[11px] font-semibold text-amber-600">
                          {s.summary.unconfirmedCheckIns} to confirm
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Right Column: Active Borrows or Player Attendance */}
            <section className="card-surface p-5 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  {isStaff ? "Active Checkouts" : "My Borrowed Gear"}
                </h2>
                <Link
                  href="/borrows"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.activeBorrows.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">
                  No active equipment checkouts.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {data.activeBorrows.slice(0, 4).map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <SafePhoto
                          src={b.equipment.imageUrl}
                          alt={b.equipment.name}
                          className="h-11 w-14 shrink-0 rounded-lg border border-slate-100 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {b.equipment.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {b.borrower.name} •{" "}
                            {getRelativeDueLabel(b.dueTime, b.status)}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <BorrowStatusBadge status={b.status} />
                        <button
                          onClick={() => setReturnTarget(b)}
                          className="text-xs font-bold text-emerald-700 hover:underline"
                        >
                          Return
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!isStaff && data.myAttendance.length > 0 && (
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Recent Attendance
                  </h3>
                  <div className="mt-2.5 space-y-2">
                    {data.myAttendance.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="truncate font-medium text-slate-700">
                          {a.session.title}
                        </span>
                        <AttendanceStatusBadge
                          status={a.status}
                          confirmed={a.confirmed}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {returnTarget && (
        <ReturnModal
          borrow={returnTarget}
          onClose={() => setReturnTarget(null)}
          onSuccess={() => {
            setReturnTarget(null);
            setFeedback("Equipment returned and condition recorded.");
            loadDashboard();
          }}
        />
      )}
    </AppShell>
  );
}
