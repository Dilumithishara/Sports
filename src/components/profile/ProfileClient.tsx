"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Mail, Save, ShieldAlert, ShieldCheck } from "lucide-react";
import { AppShell, type ShellUser } from "@/components/layout/AppShell";
import { RoleBadge } from "@/components/ui/Badges";
import { SPORTS_LIST } from "@/lib/constants";
import { formatDateTime, getInitials } from "@/lib/utils";

interface ProfileUser extends ShellUser {
  phone?: string | null;
  createdAt?: string | Date;
}

export function ProfileClient({ initialUser }: { initialUser: ProfileUser }) {
  const [user, setUser] = useState<ProfileUser>(initialUser);
  const [stats, setStats] = useState({
    borrowCount: 0,
    overdueCount: 0,
    attendanceCount: 0,
  });
  const [form, setForm] = useState({
    name: initialUser.name,
    studentId: initialUser.studentId || "",
    sport: initialUser.sport || "Volleyball",
    phone: initialUser.phone || "",
    newPassword: "",
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/profile", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.user) {
          setUser(json.user);
          setStats(json.stats);
          setForm({
            name: json.user.name,
            studentId: json.user.studentId || "",
            sport: json.user.sport || "Volleyball",
            phone: json.user.phone || "",
            newPassword: "",
          });
        }
      })
      .catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) {
      setFeedback({ type: "err", text: json.error || "Failed to update profile" });
      return;
    }
    setUser(json.user);
    setForm((prev) => ({ ...prev, newPassword: "" }));
    setFeedback({ type: "ok", text: "Profile updated successfully." });
  }

  return (
    <AppShell user={user}>
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          My Profile
        </h1>
        <p className="text-sm text-slate-500">
          View your account details, sport affiliation, and borrowing status
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left Summary Card */}
        <div className="space-y-4 lg:col-span-4">
          <div className="card-surface p-6">
            <div className="flex items-center gap-4">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-black text-white shadow-md"
                style={{ backgroundColor: user.avatarColor || "#059669" }}
              >
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-slate-900">
                  {user.name}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  {user.email}
                </p>
                <div className="mt-2">
                  <RoleBadge role={user.role} />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center">
              <div>
                <p className="text-lg font-black text-slate-900">
                  {stats.borrowCount}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Borrows
                </p>
              </div>
              <div>
                <p className="text-lg font-black text-rose-600">
                  {stats.overdueCount}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Overdue
                </p>
              </div>
              <div>
                <p className="text-lg font-black text-emerald-700">
                  {stats.attendanceCount}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  Sessions
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              {user.borrowRestricted ? (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <div>
                    <p className="font-bold">Borrowing Restricted</p>
                    <p className="mt-0.5">
                      {user.restrictionReason ||
                        "Clear overdue gear to restore borrowing."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Borrowing Privileges Active
                </div>
              )}
            </div>

            {user.createdAt && (
              <p className="mt-4 text-[11px] text-slate-400">
                Member since {formatDateTime(user.createdAt)}
              </p>
            )}
          </div>
        </div>

        {/* Right Edit Form */}
        <div className="card-surface p-6 lg:col-span-8">
          <h2 className="text-base font-bold text-slate-900">
            Account Settings
          </h2>

          {feedback && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
                feedback.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
                  Member ID
                </label>
                <input
                  type="text"
                  value={form.studentId}
                  onChange={(e) =>
                    setForm({ ...form, studentId: e.target.value })
                  }
                  placeholder="CG-105"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
                  Primary Sport
                </label>
                <select
                  value={form.sport}
                  onChange={(e) => setForm({ ...form, sport: e.target.value })}
                  className="input-field"
                >
                  <option value="All Sports">All Sports</option>
                  {SPORTS_LIST.filter((s) => s !== "General").map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+94 77 000 0000"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
                New Password (Optional)
              </label>
              <input
                type="password"
                minLength={6}
                value={form.newPassword}
                onChange={(e) =>
                  setForm({ ...form, newPassword: e.target.value })
                }
                placeholder="Leave blank to keep current password"
                className="input-field"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
