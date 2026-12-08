import { z } from "zod";

export const STAFF_LOGIN_SCHEMA = z.object({
  email: z
    .string()
    .trim()
    .min(3, "Please enter your staff email.")
    .max(160)
    .email("Please enter a valid email address.")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(1, "Please enter your password.")
    .max(200),
});

export const ADMIN_ORDER_STATUS_VALUES = [
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
  "CANCELLED",
] as const;

export const ADMIN_PAYMENT_STATUS_VALUES = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

export const ADMIN_ORDERS_QUERY_SCHEMA = z.object({
  q: z.string().trim().max(120).optional().default(""),
  status: z.enum(["ALL", ...ADMIN_ORDER_STATUS_VALUES]).optional().default("ALL"),
  paymentStatus: z
    .enum(["ALL", ...ADMIN_PAYMENT_STATUS_VALUES])
    .optional()
    .default("ALL"),
  fulfillmentMethod: z
    .enum(["ALL", "STORE_PICKUP", "DELIVERY"])
    .optional()
    .default("ALL"),
  dateFrom: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/)
    .optional()
    .default(""),
  dateTo: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/)
    .optional()
    .default(""),
  sort: z
    .enum(["newest", "oldest", "total-desc", "total-asc"])
    .optional()
    .default("newest"),
  page: z.coerce.number().int().min(1).max(500).optional().default(1),
  limit: z.coerce.number().int().min(5).max(50).optional().default(15),
});

export const UPDATE_ORDER_STATUS_SCHEMA = z.object({
  nextStatus: z.enum(ADMIN_ORDER_STATUS_VALUES),
  note: z
    .string()
    .trim()
    .max(500, "Note must be 500 characters or fewer.")
    .optional()
    .default(""),
  notifyTelegram: z.boolean().optional().default(true),
});

export const UPDATE_ORDER_PAYMENT_SCHEMA = z.object({
  paymentStatus: z.enum(ADMIN_PAYMENT_STATUS_VALUES),
  note: z
    .string()
    .trim()
    .max(500, "Note must be 500 characters or fewer.")
    .optional()
    .default(""),
});

export const ADMIN_INVENTORY_QUERY_SCHEMA = z.object({
  q: z.string().trim().max(120).optional().default(""),
  category: z.string().trim().max(80).optional().default("ALL"),
  stockStatus: z
    .enum(["ALL", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "ON_REQUEST"])
    .optional()
    .default("ALL"),
  sort: z
    .enum(["stock-asc", "stock-desc", "available-asc", "available-desc", "name-asc"])
    .optional()
    .default("available-asc"),
  page: z.coerce.number().int().min(1).max(500).optional().default(1),
  limit: z.coerce.number().int().min(5).max(50).optional().default(15),
});

export const ADJUST_STOCK_SCHEMA = z.object({
  productId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/),
  movementType: z.enum([
    "RESTOCK",
    "DAMAGED",
    "CORRECTION",
    "RETURNED",
    "OTHER",
  ]),
  adjustmentDelta: z.coerce
    .number()
    .int("Adjustment amount must be a whole number.")
    .refine((n) => n !== 0, "Adjustment amount cannot be 0.")
    .refine(
      (n) => Math.abs(n) <= 10000,
      "Single adjustment cannot exceed 10,000 units."
    ),
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a clear reason (at least 3 characters).")
    .max(400, "Reason must be 400 characters or fewer."),
});

export const UPDATE_INVENTORY_SETTINGS_SCHEMA = z.object({
  productId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/),
  lowStockThreshold: z.coerce
    .number()
    .int("Threshold must be a whole number.")
    .min(0, "Threshold cannot be negative.")
    .max(1000, "Threshold cannot exceed 1,000."),
  availableOnRequest: z.boolean().optional(),
});

export const INVITE_STAFF_SCHEMA = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(160)
    .transform((v) => v.toLowerCase()),
  role: z.enum(["ADMIN", "STAFF"]),
});

export const ACCEPT_STAFF_INVITATION_SCHEMA = z.object({
  invitationId: z.string().trim().min(8).max(64),
  accessToken: z.string().trim().min(20).max(4096),
  password: z.string().min(10, "Password must be at least 10 characters.").max(200),
});

export const RESET_STAFF_PASSWORD_SCHEMA = z.object({
  accessToken: z.string().trim().min(20).max(4096),
  password: z.string().min(10, "Password must be at least 10 characters.").max(200),
});

export const UPDATE_STAFF_ROLE_SCHEMA = z.object({ role: z.enum(["ADMIN", "STAFF"]) });

export const TOGGLE_STAFF_ACTIVE_SCHEMA = z.object({
  isActive: z.boolean(),
});
