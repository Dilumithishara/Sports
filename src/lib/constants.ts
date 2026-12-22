// Core domain constants, role permissions, and visual mappings for CampusGear

export const ROLES = ["PLAYER", "CAPTAIN", "COACH", "ADMIN"] as const;
export type UserRole = (typeof ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  PLAYER: "Student-Athlete",
  CAPTAIN: "Team Captain",
  COACH: "Team Coach",
  ADMIN: "Equipment Manager",
};

export const EQUIPMENT_CONDITIONS = [
  "GOOD",
  "MINOR_WEAR",
  "DAMAGED",
  "MISSING_UNUSABLE",
] as const;
export type EquipmentCondition = (typeof EQUIPMENT_CONDITIONS)[number];

export const CONDITION_LABELS: Record<EquipmentCondition, string> = {
  GOOD: "Good",
  MINOR_WEAR: "Minor Wear",
  DAMAGED: "Damaged",
  MISSING_UNUSABLE: "Missing / Unusable",
};

export const EQUIPMENT_STATUSES = [
  "AVAILABLE",
  "BORROWED",
  "UNDER_REPAIR",
  "UNAVAILABLE",
] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export const BORROW_STATUSES = ["BORROWED", "OVERDUE", "RETURNED"] as const;
export type BorrowStatus = (typeof BORROW_STATUSES)[number];

export const ATTENDANCE_STATUSES = [
  "PENDING",
  "PRESENT",
  "ABSENT",
  "LATE",
  "EXCUSED",
] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const SPORTS_LIST = [
  "Volleyball",
  "Cricket",
  "Football",
  "Basketball",
  "Badminton",
  "Athletics",
  "Netball",
  "General",
] as const;

export const GEAR_CATEGORIES = [
  "Balls",
  "Kits",
  "Nets & Goals",
  "Rackets",
  "Training Gear",
] as const;

// Maps sport/category to curated realistic local sports photos
export function getDefaultGearImage(sport: string, category?: string): string {
  const s = sport.toLowerCase();
  const c = (category || "").toLowerCase();
  if (c.includes("net")) return "/images/gear/nets.jpg";
  if (s.includes("volleyball")) return "/images/gear/volleyball.jpg";
  if (s.includes("cricket")) return "/images/gear/cricket.jpg";
  if (s.includes("football")) return "/images/gear/football.jpg";
  if (s.includes("basketball")) return "/images/gear/basketball.jpg";
  if (s.includes("badminton")) return "/images/gear/badminton.jpg";
  return "/images/gear/general.jpg";
}

// Pick distinct realistic sport/court photo for practice session cards
export function getSessionBannerImage(sport: string, title?: string): string {
  const s = sport.toLowerCase();
  const t = (title || "").toLowerCase();
  if (s.includes("volleyball")) {
    return t.includes("drill") || t.includes("serve") || t.includes("net")
      ? "/images/gear/nets.jpg"
      : "/images/gear/volleyball.jpg";
  }
  if (s.includes("cricket")) return "/images/gear/cricket.jpg";
  if (s.includes("football")) return "/images/gear/football.jpg";
  if (s.includes("basketball")) return "/images/gear/basketball.jpg";
  if (s.includes("badminton")) return "/images/gear/badminton.jpg";
  return "/images/campus-hero.jpg";
}

export function canManageInventory(role: string): boolean {
  return role === "ADMIN" || role === "COACH" || role === "CAPTAIN";
}

export function canManageSessions(role: string): boolean {
  return role === "ADMIN" || role === "COACH" || role === "CAPTAIN";
}

export function canClearRestrictions(role: string): boolean {
  return role === "ADMIN" || role === "COACH" || role === "CAPTAIN";
}
