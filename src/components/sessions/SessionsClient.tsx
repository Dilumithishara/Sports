"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MapPin,
  X,
} from "lucide-react";
import { AppShell, type ShellUser } from "@/components/layout/AppShell";
import { SafePhoto } from "@/components/ui/SafePhoto";
import {
  canManageSessions,
  getSessionBannerImage,
  SPORTS_LIST,
} from "@/lib/constants";
import { formatShortDate } from "@/lib/utils";

interface SessionItem {
  id: string;
  title: string;
  sport: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  status: string;
  attendanceFinalized: boolean;
  summary: {
    total: number;
    present: number;
    late: number;
    unconfirmedCheckIns: number;
    attendanceRate: number;
  };
  myAttendance?: {
    status: string;
    confirmed: boolean;
  } | null;
}

export function SessionsClient({ user }: { user: ShellUser }) {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [sportFilter, setSportFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isStaff = canManageSessions(user.role);

  async function loadSessions() {
    setLoading(true);
    const params = new URLSearchParams();
    if (sportFilter !== "ALL") params.set("sport", sportFilter);
    const res = await fetch(`/api/sessions?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      setSessions(json.sessions || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sportFilter]);

  async function handleSelfCheckIn(sessionId: string) {
    const res = await fetch(`/api/sessions/${sessionId}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "self_check_in", status: "PRESENT" }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback(json.error || "Unable to submit check-in");
      return;
    }
    setFeedback("Self check-in sent! Waiting for Coach/Captain confirmation.");
    loadSessions();
  }

  return (
    <AppShell user={user}>
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Practice Schedule
          </h1>
          <p className="text-sm text-slate-500">
            Training sessions and team attendance tracking
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="input-field w-auto min-w-[150px]"
          >
            <option value="ALL">All Sports</option>
            {SPORTS_LIST.filter((s) => s !== "General").map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {isStaff && (
            <button
              onClick={() => setShowCreate(true)}
              className="btn-primary shrink-0"
            >
              <CalendarPlus className="h-4 w-4" />
              Schedule Practice
            </button>
          )}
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

      {loading ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : sessions.length === 0 ? (
        <div className="card-surface mt-6 p-12 text-center text-sm text-slate-500">
          No practice sessions scheduled.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="card-interactive group flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="relative h-32 overflow-hidden bg-slate-900">
                  <SafePhoto
                    src={getSessionBannerImage(s.sport, s.title)}
                    alt={s.sport}
                    className="h-full w-full object-cover opacity-80 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/35 to-transparent" />
                  <div className="absolute inset-x-4 bottom-3 flex items-center justify-between">
                    <span className="rounded-md bg-emerald-500 px-2.5 py-0.5 text-xs font-bold text-slate-950">
                      {s.sport}
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {formatShortDate(s.date)}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h2 className="line-clamp-1 text-base font-bold text-slate-900">
                    {s.title}
                  </h2>
                  <div className="mt-2 space-y-1 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {s.startTime} – {s.endTime}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {s.venue}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span className="text-slate-500">Attendance</span>
                      <span className="text-emerald-700">
                        {s.summary.attendanceRate}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${s.summary.attendanceRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 px-5 pb-5">
                {!s.attendanceFinalized &&
                  (!s.myAttendance || s.myAttendance.status === "PENDING") && (
                    <button
                      onClick={() => handleSelfCheckIn(s.id)}
                      className="btn-secondary min-h-[40px] flex-1 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Check In
                    </button>
                  )}
                <Link
                  href={`/sessions/${s.id}`}
                  className="btn-primary min-h-[40px] flex-1 py-2 text-xs"
                >
                  {isStaff ? "Attendance" : "Details"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateSessionModal
          defaultSport={
            user.sport && user.sport !== "All Sports" ? user.sport : "Volleyball"
          }
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false);
            setFeedback("Practice session scheduled and team notified.");
            loadSessions();
          }}
        />
      )}
    </AppShell>
  );
}

function CreateSessionModal({
  defaultSport,
  onClose,
  onSuccess,
}: {
  defaultSport: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    title: "",
    sport: defaultSport,
    date: today,
    startTime: "16:30",
    endTime: "18:30",
    venue: "University Indoor Court",
    notes: "",
  });
  const [players, setPlayers] = useState<
    Array<{ id: string; name: string; sport?: string | null; role: string }>
  >([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then((json) => {
        const list = (json.users || []).filter(
          (u: { role: string }) => u.role === "PLAYER" || u.role === "CAPTAIN"
        );
        setPlayers(list);
        setSelectedIds(
          list
            .filter((u: { sport?: string | null }) => u.sport === form.sport)
            .map((u: { id: string }) => u.id)
        );
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function togglePlayer(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, inviteeIds: selectedIds }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to create session");
      setSubmitting(false);
      return;
    }
    onSuccess();
  }

  return (
    <div className="fade-overlay fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[1px] sm:items-center sm:p-4">
      <div className="fade-modal max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Schedule Practice Session
          </h2>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Session Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Evening Volleyball Block & Serve Drills"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Sport
              </label>
              <select
                value={form.sport}
                onChange={(e) => {
                  const nextSport = e.target.value;
                  setForm({ ...form, sport: nextSport });
                  setSelectedIds(
                    players
                      .filter((p) => p.sport === nextSport)
                      .map((p) => p.id)
                  );
                }}
                className="input-field"
              >
                {SPORTS_LIST.filter((s) => s !== "General").map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Date
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Start Time
              </label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                End Time
              </label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Venue
            </label>
            <input
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Invitees ({selectedIds.length} selected)
            </label>
            <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-2.5">
              {players.map((p) => (
                <label
                  key={p.id}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-xs hover:bg-slate-50"
                >
                  <span className="font-medium text-slate-800">
                    {p.name}{" "}
                    <span className="text-slate-400">({p.sport})</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p.id)}
                    onChange={() => togglePlayer(p.id)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex-1"
            >
              {submitting ? "Scheduling..." : "Publish & Notify"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
