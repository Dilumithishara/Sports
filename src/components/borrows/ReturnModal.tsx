"use client";

import React, { useState } from "react";
import { AlertTriangle, Camera, CheckCircle2, X } from "lucide-react";
import { CONDITION_LABELS, EQUIPMENT_CONDITIONS, type EquipmentCondition } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface ReturnTargetBorrow {
  id: string;
  quantity: number;
  equipment: {
    id: string;
    name: string;
    code: string;
    imageUrl?: string;
  };
  borrower?: {
    name: string;
  };
}

export function ReturnModal({
  borrow,
  onClose,
  onSuccess,
}: {
  borrow: ReturnTargetBorrow;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [returnCondition, setReturnCondition] =
    useState<EquipmentCondition>("GOOD");
  const [conditionNotes, setConditionNotes] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 900 * 1024) {
      setError("Please choose an image under 900KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/borrows/${borrow.id}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          returnCondition,
          conditionNotes,
          photoUrl: photoUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to log return");
        setSubmitting(false);
        return;
      }
      onSuccess();
    } catch {
      setError("Network error while returning equipment");
      setSubmitting(false);
    }
  }

  const isCritical =
    returnCondition === "DAMAGED" || returnCondition === "MISSING_UNUSABLE";

  return (
    <div className="fade-overlay fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[1px] sm:items-center sm:p-4">
      <div className="fade-modal max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Return &amp; Condition Check
            </h2>
            <p className="text-xs text-slate-500">
              {borrow.equipment.name} ({borrow.equipment.code}) • Qty{" "}
              {borrow.quantity}
              {borrow.borrower ? ` • ${borrow.borrower.name}` : ""}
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Equipment Condition on Return
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {EQUIPMENT_CONDITIONS.map((cond) => {
                const selected = returnCondition === cond;
                const warn =
                  cond === "DAMAGED" || cond === "MISSING_UNUSABLE";
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setReturnCondition(cond)}
                    className={cn(
                      "flex min-h-[52px] flex-col items-start justify-center rounded-xl border p-3 text-left transition",
                      selected
                        ? warn
                          ? "border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-500/20"
                          : "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <span className="text-sm font-bold">
                      {CONDITION_LABELS[cond]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {isCritical && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <p>
                Marking as <strong>{CONDITION_LABELS[returnCondition]}</strong>{" "}
                sets availability to{" "}
                <strong>
                  {returnCondition === "DAMAGED"
                    ? "Under Repair"
                    : "Unavailable"}
                </strong>{" "}
                and alerts the Coach &amp; Equipment Manager automatically.
              </p>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Condition Notes {isCritical ? "(Recommended)" : "(Optional)"}
            </label>
            <textarea
              rows={3}
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              placeholder="e.g., Minor scuffs on surface, or snapped string during match..."
              className="input-field min-h-[84px]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Supporting Photo (Optional)
            </label>
            <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50/40">
              <Camera className="h-4 w-4" />
              <span>{photoUrl ? "Change Condition Photo" : "Attach Condition Photo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {photoUrl && (
              <div className="mt-2 flex items-center gap-3">
                <img
                  src={photoUrl}
                  alt="Condition preview"
                  className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPhotoUrl("")}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Remove photo
                </button>
              </div>
            )}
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
              className={cn(
                "flex-1",
                isCritical ? "btn-danger" : "btn-primary"
              )}
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? "Saving..." : "Confirm Return"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
