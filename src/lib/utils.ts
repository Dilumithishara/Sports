// Formatting and UI class helpers

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDateTime(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "—";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function isValidObjectId(id: string): boolean {
  return /^[a-fA-F0-9]{24}$/.test(id);
}

export function getRelativeDueLabel(dueTime: Date | string, status: string): string {
  if (status === "RETURNED") return "Returned";
  const due = typeof dueTime === "string" ? new Date(dueTime) : dueTime;
  const diffMs = due.getTime() - Date.now();
  const absMin = Math.round(Math.abs(diffMs) / 60000);
  if (diffMs < 0) {
    if (absMin < 60) return `Overdue by ${absMin}m`;
    const hrs = Math.floor(absMin / 60);
    if (hrs < 24) return `Overdue by ${hrs}h ${absMin % 60}m`;
    return `Overdue by ${Math.floor(hrs / 24)}d`;
  }
  if (absMin < 60) return `Due in ${absMin}m`;
  const hrs = Math.floor(absMin / 60);
  if (hrs < 24) return `Due in ${hrs}h ${absMin % 60}m`;
  return `Due in ${Math.floor(hrs / 24)}d`;
}
