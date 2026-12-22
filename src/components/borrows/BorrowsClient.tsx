"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing, CheckCircle2, Package } from "lucide-react";
import { AppShell, type ShellUser } from "@/components/layout/AppShell";
import { BorrowStatusBadge, ConditionBadge } from "@/components/ui/Badges";
import { SafePhoto } from "@/components/ui/SafePhoto";
import {
  ReturnModal,
  type ReturnTargetBorrow,
} from "@/components/borrows/ReturnModal";
import { canManageInventory } from "@/lib/constants";
import { cn, formatDateTime, getRelativeDueLabel } from "@/lib/utils";

interface BorrowItem {
  id: string;
  quantity: number;
  borrowTime: string;
  dueTime: string;
  returnTime?: string | null;
  status: string;
  returnCondition?: string | null;
  conditionNotes?: string | null;
  equipment: {
    id: string;
    name: string;
    code: string;
    imageUrl: string;
  };
  borrower: {
    id: string;
    name: string;
    studentId?: string | null;
    role: string;
  };
}

export function BorrowsClient({ user }: { user: ShellUser }) {
  const [borrows, setBorrows] = useState<BorrowItem[]>([]);
  const [tab, setTab] = useState<"ACTIVE" | "OVERDUE" | "RETURNED">("ACTIVE");
  const [loading, setLoading] = useState(true);
  const [returnTarget, setReturnTarget] = useState<ReturnTargetBorrow | null>(
    null
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const isStaff = canManageInventory(user.role);

  async function loadBorrows() {
    setLoading(true);
    const res = await fetch("/api/borrows", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setBorrows(json.borrows || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadBorrows();
  }, []);

  async function sendReminder(id: string) {
    const res = await fetch(`/api/borrows/${id}/remind`, { method: "POST" });
    if (res.ok) {
      setFeedback("Return reminder sent.");
    }
  }

  const filtered = borrows.filter((b) => {
    if (tab === "ACTIVE") return b.status === "BORROWED" || b.status === "OVERDUE";
    if (tab === "OVERDUE") return b.status === "OVERDUE";
    return b.status === "RETURNED";
  });

  const overdueCount = borrows.filter((b) => b.status === "OVERDUE").length;
  const activeCount = borrows.filter(
    (b) => b.status === "BORROWED" || b.status === "OVERDUE"
  ).length;

  return (
    <AppShell user={user}>
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Borrows &amp; Returns
          </h1>
          <p className="text-sm text-slate-500">
            Track due deadlines, overdue items, and return inspections
          </p>
        </div>
        <Link href="/inventory" className="btn-primary shrink-0">
          <Package className="h-4 w-4" />
          Borrow Gear
        </Link>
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

      <div className="mt-5 flex gap-2">
        {[
          { key: "ACTIVE", label: `Active (${activeCount})` },
          { key: "OVERDUE", label: `Overdue (${overdueCount})` },
          { key: "RETURNED", label: "History" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-bold transition",
              tab === t.key
                ? t.key === "OVERDUE"
                  ? "bg-rose-600 text-white"
                  : "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-5 h-56 animate-pulse rounded-2xl bg-slate-200/70" />
      ) : filtered.length === 0 ? (
        <div className="card-surface mt-6 p-12 text-center text-sm text-slate-500">
          No records in this view.
        </div>
      ) : (
        <>
          {/* Clean Desktop Data Table */}
          <div className="card-surface mt-5 hidden overflow-hidden md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Equipment</th>
                  <th className="px-5 py-3.5">Borrower</th>
                  <th className="px-5 py-3.5">Due / Returned</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <SafePhoto
                          src={b.equipment.imageUrl}
                          alt={b.equipment.name}
                          className="h-10 w-12 shrink-0 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-bold text-slate-900">
                            {b.equipment.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {b.equipment.code} • Qty {b.quantity}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">
                        {b.borrower.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {b.borrower.studentId || b.borrower.role}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {b.status === "RETURNED" ? (
                        <span className="text-slate-600">
                          {formatDateTime(b.returnTime)}
                        </span>
                      ) : (
                        <span
                          className={
                            b.status === "OVERDUE"
                              ? "font-semibold text-rose-600"
                              : "text-slate-700"
                          }
                        >
                          {getRelativeDueLabel(b.dueTime, b.status)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <BorrowStatusBadge status={b.status} />
                        {b.returnCondition && (
                          <ConditionBadge condition={b.returnCondition} />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {b.status !== "RETURNED" ? (
                        <div className="inline-flex gap-2">
                          {isStaff && (
                            <button
                              onClick={() => sendReminder(b.id)}
                              className="btn-secondary min-h-[36px] px-3 py-1 text-xs"
                            >
                              <BellRing className="h-3.5 w-3.5" />
                              Remind
                            </button>
                          )}
                          <button
                            onClick={() => setReturnTarget(b)}
                            className="btn-primary min-h-[36px] px-3.5 py-1 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Return
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {b.conditionNotes || "Inspected"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="mt-5 space-y-3 md:hidden">
            {filtered.map((b) => (
              <div key={b.id} className="card-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <BorrowStatusBadge status={b.status} />
                  <span className="text-xs font-semibold text-slate-500">
                    Qty {b.quantity}
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900">
                  {b.equipment.name}
                </p>
                <p className="text-xs text-slate-500">
                  {b.borrower.name} • {getRelativeDueLabel(b.dueTime, b.status)}
                </p>
                {b.status !== "RETURNED" && (
                  <div className="mt-3 flex gap-2">
                    {isStaff && (
                      <button
                        onClick={() => sendReminder(b.id)}
                        className="btn-secondary flex-1 py-2 text-xs"
                      >
                        Remind
                      </button>
                    )}
                    <button
                      onClick={() => setReturnTarget(b)}
                      className="btn-primary flex-1 py-2 text-xs"
                    >
                      Return &amp; Inspect
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {returnTarget && (
        <ReturnModal
          borrow={returnTarget}
          onClose={() => setReturnTarget(null)}
          onSuccess={() => {
            setReturnTarget(null);
            setFeedback("Return recorded and equipment condition updated.");
            loadBorrows();
          }}
        />
      )}
    </AppShell>
  );
}
