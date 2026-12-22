"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { AppShell, type ShellUser } from "@/components/layout/AppShell";
import { RoleBadge } from "@/components/ui/Badges";
import { canClearRestrictions, ROLES } from "@/lib/constants";
import { getInitials } from "@/lib/utils";

interface RosterUser {
  id: string;
  name: string;
  email: string;
  role: string;
  studentId?: string | null;
  sport?: string | null;
  phone?: string | null;
  avatarColor?: string | null;
  borrowRestricted: boolean;
  restrictionReason?: string | null;
}

export function TeamClient({ user }: { user: ShellUser }) {
  const [users, setUsers] = useState<RosterUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadUsers() {
    setLoading(true);
    const res = await fetch("/api/users", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setUsers(json.users || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function clearRestriction(userId: string) {
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action: "clear_restriction" }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback(json.error || "Cannot clear restriction");
      return;
    }
    setFeedback("Borrow restriction cleared and player notified.");
    loadUsers();
  }

  async function changeRole(userId: string, role: string) {
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, action: "update_role", role }),
    });
    if (res.ok) {
      setFeedback("User role updated.");
      loadUsers();
    }
  }

  return (
    <AppShell user={user}>
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Team Roster &amp; Borrow Clearances
        </h1>
        <p className="text-sm text-slate-500">
          Manage university athletes, role permissions, and overdue borrow
          restrictions
        </p>
      </div>

      {feedback && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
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
        <div className="mt-6 h-56 animate-pulse rounded-2xl bg-slate-200/70" />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {users.map((member) => (
            <div key={member.id} className="card-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{
                      backgroundColor: member.avatarColor || "#059669",
                    }}
                  >
                    {getInitials(member.name)}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {member.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {member.studentId || member.email} •{" "}
                      {member.sport || "All Sports"}
                    </p>
                  </div>
                </div>
                <RoleBadge role={member.role} />
              </div>

              {member.borrowRestricted && (
                <div className="mt-3 flex flex-col justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-2 text-xs text-rose-800">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>
                      {member.restrictionReason || "Borrowing restricted"}
                    </span>
                  </div>
                  {canClearRestrictions(user.role) && (
                    <button
                      onClick={() => clearRestriction(member.id)}
                      className="btn-secondary min-h-[36px] shrink-0 px-3 py-1 text-xs"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Clear
                    </button>
                  )}
                </div>
              )}

              {user.role === "ADMIN" && member.id !== user.id && (
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-semibold text-slate-500">
                    Role Assignment
                  </span>
                  <select
                    value={member.role}
                    onChange={(e) => changeRole(member.id, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
