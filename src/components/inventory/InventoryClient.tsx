"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  MapPin,
  PackagePlus,
  Search,
  Wrench,
  X,
} from "lucide-react";
import { AppShell, type ShellUser } from "@/components/layout/AppShell";
import { EquipmentStatusBadge } from "@/components/ui/Badges";
import { SafePhoto } from "@/components/ui/SafePhoto";
import {
  canManageInventory,
  GEAR_CATEGORIES,
  SPORTS_LIST,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

interface EquipmentItem {
  id: string;
  name: string;
  code: string;
  sport: string;
  category: string;
  quantityTotal: number;
  quantityAvailable: number;
  condition: string;
  status: string;
  location: string;
  imageUrl: string;
  notes?: string | null;
}

interface SessionOption {
  id: string;
  title: string;
  date: string;
}

interface UserOption {
  id: string;
  name: string;
  role: string;
}

export function InventoryClient({ user }: { user: ShellUser }) {
  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [sessions, setSessions] = useState<SessionOption[]>([]);
  const [players, setPlayers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sportFilter, setSportFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [borrowItem, setBorrowItem] = useState<EquipmentItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const isStaff = canManageInventory(user.role);

  async function loadData() {
    setLoading(true);
    const params = new URLSearchParams();
    if (sportFilter !== "ALL") params.set("sport", sportFilter);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (search.trim()) params.set("q", search.trim());

    const [eqRes, sessRes] = await Promise.all([
      fetch(`/api/equipment?${params.toString()}`, { cache: "no-store" }),
      fetch("/api/sessions", { cache: "no-store" }),
    ]);

    if (eqRes.ok) {
      const json = await eqRes.json();
      setItems(json.equipment || []);
    }
    if (sessRes.ok) {
      const sJson = await sessRes.json();
      setSessions(sJson.sessions || []);
    }
    if (isStaff && players.length === 0) {
      const uRes = await fetch("/api/users", { cache: "no-store" });
      if (uRes.ok) {
        const uJson = await uRes.json();
        setPlayers(uJson.users || []);
      }
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sportFilter, statusFilter]);

  async function handleMarkRepaired(id: string) {
    const res = await fetch(`/api/equipment/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_repaired" }),
    });
    if (res.ok) {
      setFeedback({
        type: "ok",
        text: "Equipment marked repaired and returned to stock.",
      });
      loadData();
    }
  }

  return (
    <AppShell user={user}>
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Equipment Catalog
          </h1>
          <p className="text-sm text-slate-500">
            Browse availability and log gear checkouts
          </p>
        </div>
        {isStaff && (
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary shrink-0"
          >
            <PackagePlus className="h-4 w-4" />
            Add Equipment
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={cn(
            "mt-4 flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-medium",
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          )}
        >
          <span>{feedback.text}</span>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs font-bold underline"
          >
            Close
          </button>
        </div>
      )}

      {/* Clean Single-Row Web Filter Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadData();
        }}
        className="mt-5 grid gap-3 sm:grid-cols-12"
      >
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, asset code, or location..."
            className="input-field pl-11"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="input-field"
          >
            <option value="ALL">All Sports</option>
            {SPORTS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2 sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="BORROWED">Checked Out</option>
            <option value="UNDER_REPAIR">Under Repair</option>
          </select>
          <button type="submit" className="btn-secondary shrink-0 px-3.5">
            Go
          </button>
        </div>
      </form>

      {/* Clean Web Grid */}
      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface mt-6 p-12 text-center text-sm text-slate-500">
          No equipment matches the selected filters.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => {
            const canBorrow =
              item.quantityAvailable > 0 &&
              item.status !== "UNDER_REPAIR" &&
              item.status !== "UNAVAILABLE" &&
              !user.borrowRestricted;

            return (
              <div
                key={item.id}
                className="card-interactive group flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="relative h-40 overflow-hidden bg-slate-900">
                    <SafePhoto
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                    <div className="absolute right-3 top-3">
                      <EquipmentStatusBadge status={item.status} />
                    </div>
                    <span className="absolute bottom-2.5 left-3 text-xs font-bold text-white/95">
                      {item.code}
                    </span>
                  </div>

                  <div className="p-4">
                    <p className="text-xs font-semibold text-emerald-700">
                      {item.sport}
                    </p>
                    <h2 className="mt-0.5 line-clamp-1 text-base font-bold text-slate-900">
                      {item.name}
                    </h2>
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {item.location}
                      </span>
                      <span className="shrink-0 font-bold text-slate-800">
                        {item.quantityAvailable}/{item.quantityTotal}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 px-4 pb-4">
                  <button
                    disabled={!canBorrow}
                    onClick={() => setBorrowItem(item)}
                    className="btn-primary min-h-[40px] flex-1 py-2"
                  >
                    {user.borrowRestricted
                      ? "Restricted"
                      : canBorrow
                        ? "Borrow"
                        : "Unavailable"}
                  </button>
                  {isStaff &&
                    (item.status === "UNDER_REPAIR" ||
                      item.status === "UNAVAILABLE") && (
                      <button
                        onClick={() => handleMarkRepaired(item.id)}
                        className="btn-secondary min-h-[40px] px-3 py-2"
                        title="Mark Repaired"
                      >
                        <Wrench className="h-4 w-4 text-emerald-600" />
                      </button>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {borrowItem && (
        <BorrowModal
          item={borrowItem}
          user={user}
          sessions={sessions}
          players={players}
          onClose={() => setBorrowItem(null)}
          onSuccess={() => {
            setBorrowItem(null);
            setFeedback({
              type: "ok",
              text: `Borrowed ${borrowItem.name}. Remember to return on time.`,
            });
            loadData();
          }}
        />
      )}

      {showAddModal && (
        <AddEquipmentModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            setFeedback({ type: "ok", text: "New equipment added." });
            loadData();
          }}
        />
      )}
    </AppShell>
  );
}

function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function BorrowModal({
  item,
  user,
  sessions,
  players,
  onClose,
  onSuccess,
}: {
  item: EquipmentItem;
  user: ShellUser;
  sessions: SessionOption[];
  players: UserOption[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const isStaff = canManageInventory(user.role);
  const defaultDue = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const [quantity, setQuantity] = useState(1);
  const [borrowerId, setBorrowerId] = useState(user.id);
  const [sessionId, setSessionId] = useState("");
  const [dueTime, setDueTime] = useState(toLocalDateTimeInput(defaultDue));
  const [purpose, setPurpose] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setDueOffsetHours(hours: number) {
    setDueTime(
      toLocalDateTimeInput(new Date(Date.now() + hours * 60 * 60 * 1000))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/borrows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipmentId: item.id,
          borrowerId: isStaff ? borrowerId : user.id,
          sessionId: sessionId || null,
          quantity,
          dueTime: new Date(dueTime).toISOString(),
          purpose,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to borrow item");
        setSubmitting(false);
        return;
      }
      onSuccess();
    } catch {
      setError("Network error while creating borrow record");
      setSubmitting(false);
    }
  }

  return (
    <div className="fade-overlay fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[1px] sm:items-center sm:p-4">
      <div className="fade-modal max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Borrow {item.name}
            </h2>
            <p className="text-xs text-slate-500">
              {item.code} • {item.quantityAvailable} available at {item.location}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                max={item.quantityAvailable}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="input-field"
              />
            </div>
            {isStaff && (
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Member
                </label>
                <select
                  value={borrowerId}
                  onChange={(e) => setBorrowerId(e.target.value)}
                  className="input-field"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.role})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Return Deadline
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {[
                { label: "+2 Hours", hrs: 2 },
                { label: "+4 Hours", hrs: 4 },
                { label: "Tomorrow", hrs: 18 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setDueOffsetHours(preset.hrs)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <input
              type="datetime-local"
              required
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Practice Session (Optional)
            </label>
            <select
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
              className="input-field"
            >
              <option value="">General Training</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.date} • {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Purpose
            </label>
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g., Practice match warm-up"
              className="input-field"
            />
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
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? "Logging..." : "Confirm Borrow"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddEquipmentModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    code: "",
    sport: "Volleyball",
    category: "Balls",
    quantityTotal: 5,
    location: "Indoor Court Locker A",
    notes: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/equipment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Failed to add equipment");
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
            Add Sports Equipment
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
              Item Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Practice Volleyball Net"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Asset Code
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="VB-009"
                className="input-field uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Total Quantity
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.quantityTotal}
                onChange={(e) =>
                  setForm({ ...form, quantityTotal: Number(e.target.value) })
                }
                className="input-field"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Sport
              </label>
              <select
                value={form.sport}
                onChange={(e) => setForm({ ...form, sport: e.target.value })}
                className="input-field"
              >
                {SPORTS_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {GEAR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Storage Location
            </label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-field"
            />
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
              {submitting ? "Adding..." : "Save Equipment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
