import { z } from "zod";
import {
  ATTENDANCE_STATUSES,
  EQUIPMENT_CONDITIONS,
  EQUIPMENT_STATUSES,
  ROLES,
} from "./constants";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid university email"),
  password: z.string().min(4, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(ROLES).optional().default("PLAYER"),
  studentId: z.string().optional(),
  sport: z.string().optional(),
  phone: z.string().optional(),
});

export const equipmentCreateSchema = z.object({
  name: z.string().min(2, "Equipment name is required"),
  code: z.string().min(2, "Asset code is required").toUpperCase(),
  sport: z.string().min(2, "Sport is required"),
  category: z.string().min(2, "Category is required"),
  quantityTotal: z.coerce.number().int().min(1).max(500),
  condition: z.enum(EQUIPMENT_CONDITIONS).optional().default("GOOD"),
  status: z.enum(EQUIPMENT_STATUSES).optional().default("AVAILABLE"),
  location: z.string().min(2, "Storage location is required"),
  imageUrl: z.string().optional(),
  notes: z.string().optional(),
});

export const equipmentUpdateSchema = equipmentCreateSchema.partial().extend({
  quantityAvailable: z.coerce.number().int().min(0).max(500).optional(),
});

export const borrowCreateSchema = z.object({
  equipmentId: z.string().min(1, "Select an equipment item"),
  borrowerId: z.string().optional(),
  sessionId: z.string().optional().nullable(),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
  dueTime: z.string().min(1, "Return deadline is required"),
  purpose: z.string().max(250).optional(),
});

export const borrowReturnSchema = z.object({
  returnCondition: z.enum(EQUIPMENT_CONDITIONS),
  conditionNotes: z.string().max(500).optional(),
  photoUrl: z.string().max(1500000).optional(),
});

export const sessionCreateSchema = z.object({
  title: z.string().min(3, "Session title is required"),
  sport: z.string().min(2, "Sport is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format"),
  startTime: z.string().min(4, "Start time is required"),
  endTime: z.string().min(4, "End time is required"),
  venue: z.string().min(2, "Venue is required"),
  notes: z.string().max(500).optional(),
  inviteeIds: z.array(z.string()).optional(),
});

export const attendanceMarkSchema = z.object({
  playerId: z.string().min(1),
  status: z.enum(ATTENDANCE_STATUSES),
  confirmed: z.boolean().optional().default(true),
  note: z.string().max(300).optional(),
});

export const attendanceBatchSchema = z.object({
  finalize: z.boolean().optional(),
  records: z.array(attendanceMarkSchema).optional(),
});
