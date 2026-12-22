"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
} from "lucide-react";
import { AppShell, type ShellUser } from "@/components/layout/AppShell";
import { AttendanceStatusBadge } from "@/components/ui/Badges";
import { canManageSessions } from "@/lib/constants";
import { cn, formatShortDate, getInitials } from "@/lib/utils";

interface AttendanceRow {
  id: string;
  playerId: string;
  status: string;
  selfCheckedIn: boolean;
  confirmed: boolean;
  note?: string | null;
  player: {
    id: string;
    name: string;
    studentId?: string | null;
    role: string;
    sport?: string | null;
    avatarColor?: string | null;
  };
}

interface SessionDetail {
  id: string;
  title: string;
  sport: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  notes?: string | null;
  status: string;
  attendanceFinalized: boolean;
  createdBy: { name: string; role: string };
  attendance: AttendanceRow[];
  borrowRecords: Array<{
    id: string;
    quantity: number;
    status: string;
    equipment: { name: string; code: string };
    borrower: { name: string };
  }>;
}

interface Summary {
  total: number;
  present: number;
  late: number;
  absent: number;
  excused: number;
  pending: number;
  unconfirmedCheckIns: number;
  attendanceRate: number;
}

export function SessionDetailClient({
  user,
  sessionId,
}: {
  user: ShellUser;
  sessionId: string;
}) {
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isStaff = canManageSessions(user.role);

  async function loadDetail() {
    setLoading(true);
    const res = await fetch(`/api/sessions/${sessionId}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      setSession(json.session);
      setSummary(json.summary);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  async function markSingle(
    playerId: string,
    status: string,
    confirmed = true
  ) {
    setSaving(true);
    const res = await fetch(`/api/sessions/${sessionId}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        records: [{ playerId, status, confirmed }],
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setSession((prev) =>
        prev ? { ...prev, attendance: json.records } : prev
      );
      setSummary(json.summary);
    }
    setSaving(false);
  }

  async function confirmAllSelfCheckIns() {
    if (!session) return;
    const pendingRows = session.attendance.filter(
      (a) => a.selfCheckedIn && !a.confirmed
    );
    if (pendingRows.length === 0) return;

    setSaving(true);
    const res = await fetch(`/api/sessions/${sessionId}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        records: pendingRows.map((r) => ({
          playerId: r.playerId,
          status: r.status === "PENDING" ? "PRESENT" : r.status,
          confirmed: true,
        })),
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setSession((prev) =>
        prev ? { ...prev, attendance: json.records } : prev
      );
      setSummary(json.summary);
      setFeedback("All pending self check-ins confirmed!");
    }
    setSaving(false);
  }

  async function finalizeAttendance() {
    if (!session) return;
    setSaving(true);
    // Any remaining PENDING entries default to ABSENT upon finalization
    const unresolved = session.attendance.filter((a) => a.status === "PENDING");
    const res = await fetch(`/api/sessions/${sessionId}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        finalize: true,
        records: unresolved.map((r) => ({
          playerId: r.playerId,
          status: "ABSENT",
          confirmed: true,
        })),
      }),
    });
    if (res.ok) {
      setFeedback("Session attendance finalized and player summaries updated.");
      loadDetail();
    }
    setSaving(false);
  }

  async function selfCheckIn(status: "PRESENT" | "LATE") {
    setSaving(true);
    const res = await fetch(`/api/sessions/${sessionId}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "self_check_in", status }),
    });
    if (res.ok) {
      setFeedback(
        "Self check-in submitted! Coach/Captain confirmation is required to lock the record."
      );
      loadDetail();
    }
    setSaving(false);
  }

  return (
    <AppShell user={user}>
      <Link
        href="/sessions"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Practice Schedule
      </Link>

      {loading || !session || !summary ? (
        <div className="mt-4 h-64 animate-pulse rounded-2xl bg-slate-200/70" />
      ) : (
        <div className="mt-4 space-y-6">
          {/* Header Card */}
          <div className="card-surface p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    {session.sport}
                  </span>
                  {session.attendanceFinalized ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-0.5 text-xs font-bold text-white">
                      <Lock className="h-3 w-3" />
                      Attendance Finalized
                    </span>
                  ) : (
                    <span className="rounded-full bg-sky-50 px-3 py-0.5 text-xs font-bold text-sky-700">
                      Open for Attendance
                    </span>
                  )}
                </div>
                <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
                  {session.title}
                </h1>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" />
                    {formatShortDate(session.date)} • {session.startTime} –{" "}
                    {session.endTime}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {session.venue}
                  </span>
                </div>
                {session.notes && (
                  <p className="mt-2 text-sm text-slate-600">{session.notes}</p>
                )}
              </div>

              {isStaff && !session.attendanceFinalized && (
                <div className="flex flex-wrap gap-2">
                  {summary.unconfirmedCheckIns > 0 && (
                    <button
                      disabled={saving}
                      onClick={confirmAllSelfCheckIns}
                      className="btn-secondary"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      Confirm Check-Ins ({summary.unconfirmedCheckIns})
                    </button>
                  )}
                  <button
                    disabled={saving}
                    onClick={finalizeAttendance}
                    className="btn-primary"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Finalize Attendance
                  </button>
                </div>
              )}
            </div>

            {/* Summary Strip */}
            <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {[
                { label: "Rate", value: `${summary.attendanceRate}%`, cls: "text-emerald-700" },
                { label: "Present", value: summary.present, cls: "text-emerald-700" },
                { label: "Late", value: summary.late, cls: "text-amber-700" },
                { label: "Absent", value: summary.absent, cls: "text-rose-700" },
                { label: "Excused", value: summary.excused, cls: "text-sky-700" },
                { label: "Pending", value: summary.pending, cls: "text-slate-600" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-slate-50 p-3 text-center"
                >
                  <p className={cn("text-lg font-extrabold", stat.cls)}>
                    {stat.value}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {feedback && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              {feedback}
            </div>
          )}

          {/* Player Self-Check-In Card */}
          {!session.attendanceFinalized && !isStaff && (
            <div className="card-surface border-emerald-200 bg-emerald-50/40 p-5">
              <h2 className="text-base font-bold text-slate-900">
                Player Self Check-In
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Tap below when you arrive at the venue. Your Coach or Captain
                will confirm your check-in.
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  disabled={saving}
                  onClick={() => selfCheckIn("PRESENT")}
                  className="btn-primary"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Check In: Present
                </button>
                <button
                  disabled={saving}
                  onClick={() => selfCheckIn("LATE")}
                  className="btn-secondary"
                >
                  <Clock className="h-4 w-4 text-amber-600" />
                  Check In: Running Late
                </button>
              </div>
            </div>
          )}

          {/* Attendance Roster */}
          <div className="card-surface p-5">
            <h2 className="text-base font-bold text-slate-900">
              Team Attendance Roster ({session.attendance.length})
            </h2>
            <div className="mt-4 space-y-2.5">
              {session.attendance.map((row) => (
                <div
                  key={row.id}
                  className={cn(
                    "flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center",
                    row.selfCheckedIn && !row.confirmed
                      ? "border-amber-300 bg-amber-50/40"
                      : "border-slate-200 bg-white"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{
                        backgroundColor: row.player.avatarColor || "#059669",
                      }}
                    >
                      {getInitials(row.player.name)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {row.player.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {row.player.studentId || row.player.role}
                        {row.selfCheckedIn && !row.confirmed
                          ? " • Self check-in awaiting confirmation"
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isStaff && !session.attendanceFinalized ? (
                      <>
                        {(["PRESENT", "LATE", "ABSENT", "EXCUSED"] as const).map(
                          (st) => (
                            <button
                              key={st}
                              disabled={saving}
                              onClick={() => markSingle(row.playerId, st, true)}
                              className={cn(
                                "min-h-[38px] rounded-lg border px-2.5 py-1 text-xs font-bold transition",
                                row.status === st && row.confirmed
                                  ? st === "PRESENT"
                                    ? "border-emerald-600 bg-emerald-600 text-white"
                                    : st === "LATE"
                                      ? "border-amber-500 bg-amber-500 text-white"
                                      : st === "ABSENT"
                                        ? "border-rose-600 bg-rose-600 text-white"
                                        : "border-sky-600 bg-sky-600 text-white"
                                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              {st}
                            </button>
                          )
                        )}
                        {row.selfCheckedIn && !row.confirmed && (
                          <button
                            disabled={saving}
                            onClick={() =>
                              markSingle(
                                row.playerId,
                                row.status === "PENDING"
                                  ? "PRESENT"
                                  : row.status,
                                true
                              )
                            }
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white hover:bg-amber-700"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Confirm
                          </button>
                        )}
                      </>
                    ) : (
                      <AttendanceStatusBadge
                        status={row.status}
                        confirmed={row.confirmed}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gear Linked to Session */}
          {session.borrowRecords.length > 0 && (
            <div className="card-surface p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Package className="h-5 w-5 text-emerald-600" />
                Equipment Issued for This Session
              </h2>
              <div className="mt-3 space-y-2">
                {session.borrowRecords.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm"
                  >
                    <div>
                      <span className="font-bold text-slate-900">
                        {b.equipment.name}
                      </span>{" "}
                      <span className="text-xs text-slate-500">
                        ({b.equipment.code}) • Qty {b.quantity}
                      </span>
                      <p className="text-xs text-slate-500">
                        Checked out by {b.borrower.name}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-700">
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
