"use client";

import React, { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { AppShell, type ShellUser } from "@/components/layout/AppShell";
import { ConditionBadge, EquipmentStatusBadge } from "@/components/ui/Badges";

interface ReportEquipment {
  id: string;
  code: string;
  name: string;
  sport: string;
  quantityTotal: number;
  quantityAvailable: number;
  condition: string;
  status: string;
  location: string;
}

interface ReportSession {
  id: string;
  title: string;
  sport: string;
  date: string;
  attendanceFinalized: boolean;
  summary: {
    total: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    attendanceRate: number;
  };
}

export function ReportsClient({ user }: { user: ShellUser }) {
  const [equipment, setEquipment] = useState<ReportEquipment[]>([]);
  const [sessions, setSessions] = useState<ReportSession[]>([]);
  const [borrowsCount, setBorrowsCount] = useState({
    total: 0,
    overdue: 0,
    returnedDamaged: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [eqRes, sessRes, brRes] = await Promise.all([
        fetch("/api/equipment", { cache: "no-store" }),
        fetch("/api/sessions", { cache: "no-store" }),
        fetch("/api/borrows", { cache: "no-store" }),
      ]);
      if (eqRes.ok) {
        const j = await eqRes.json();
        setEquipment(j.equipment || []);
      }
      if (sessRes.ok) {
        const j = await sessRes.json();
        setSessions(j.sessions || []);
      }
      if (brRes.ok) {
        const j = await brRes.json();
        const list = j.borrows || [];
        setBorrowsCount({
          total: list.length,
          overdue: list.filter((b: { status: string }) => b.status === "OVERDUE")
            .length,
          returnedDamaged: list.filter(
            (b: { returnCondition?: string }) =>
              b.returnCondition === "DAMAGED" ||
              b.returnCondition === "MISSING_UNUSABLE"
          ).length,
        });
      }
      setLoading(false);
    }
    load();
  }, []);

  function exportInventoryCsv() {
    const header = [
      "Code",
      "Name",
      "Sport",
      "Available",
      "Total",
      "Condition",
      "Status",
      "Location",
    ];
    const rows = equipment.map((e) => [
      e.code,
      `"${e.name.replace(/"/g, '""')}"`,
      e.sport,
      e.quantityAvailable,
      e.quantityTotal,
      e.condition,
      e.status,
      `"${e.location.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `campusgear-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell user={user}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Reports &amp; Department Summary
          </h1>
          <p className="text-sm text-slate-500">
            Equipment readiness, damage incidence &amp; practice attendance
            analytics
          </p>
        </div>
        <div className="no-print flex gap-2">
          <button onClick={exportInventoryCsv} className="btn-secondary">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button onClick={() => window.print()} className="btn-primary">
            <Printer className="h-4 w-4" />
            Print Report
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-slate-200/70" />
      ) : (
        <div className="mt-6 space-y-6">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="card-surface p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total Assets
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
                {equipment.length}
              </p>
            </div>
            <div className="card-surface p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total Borrow Logs
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
                {borrowsCount.total}
              </p>
            </div>
            <div className="card-surface p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Current Overdue
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-rose-600">
                {borrowsCount.overdue}
              </p>
            </div>
            <div className="card-surface p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Damage Incidents
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-amber-600">
                {borrowsCount.returnedDamaged}
              </p>
            </div>
          </div>

          {/* Equipment Summary Table */}
          <div className="card-surface overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-bold text-slate-900">
                Equipment Stock &amp; Condition Register
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Sport</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Condition</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {equipment.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">
                        {e.code}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {e.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{e.sport}</td>
                      <td className="px-4 py-3 font-semibold">
                        {e.quantityAvailable}/{e.quantityTotal}
                      </td>
                      <td className="px-4 py-3">
                        <ConditionBadge condition={e.condition} />
                      </td>
                      <td className="px-4 py-3">
                        <EquipmentStatusBadge status={e.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Practice Attendance Summary Table */}
          <div className="card-surface overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-bold text-slate-900">
                Practice Session Attendance Summary
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Session</th>
                    <th className="px-4 py-3">Sport</th>
                    <th className="px-4 py-3">Present</th>
                    <th className="px-4 py-3">Late</th>
                    <th className="px-4 py-3">Absent</th>
                    <th className="px-4 py-3">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-600">
                        {s.date}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {s.title}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{s.sport}</td>
                      <td className="px-4 py-3 font-bold text-emerald-700">
                        {s.summary.present}
                      </td>
                      <td className="px-4 py-3 font-bold text-amber-700">
                        {s.summary.late}
                      </td>
                      <td className="px-4 py-3 font-bold text-rose-700">
                        {s.summary.absent}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-slate-900">
                        {s.summary.attendanceRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
