import type { FulfillmentMethod, OrderStatus, PaymentStatus } from "@/generated/prisma/enums";

export type AdminOrderStatus =
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export type AdminPaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export const ORDER_STATUS_LABELS: Record<AdminOrderStatus, string> = {
  PENDING_CONFIRMATION: "Pending Confirmation",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  READY_FOR_PICKUP: "Ready for Pickup",
  OUT_FOR_DELIVERY: "Out for Delivery",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<AdminPaymentStatus, string> = {
  UNPAID: "Unpaid",
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

export function getAllowedNextOrderStatuses(
  currentStatus: OrderStatus,
  fulfillmentMethod: FulfillmentMethod
): AdminOrderStatus[] {
  const isPickup = fulfillmentMethod === "STORE_PICKUP";

  switch (currentStatus) {
    case "PENDING_CONFIRMATION":
      return ["CONFIRMED", "CANCELLED"];
    case "CONFIRMED":
      return isPickup
        ? ["PROCESSING", "READY_FOR_PICKUP", "CANCELLED"]
        : ["PROCESSING", "OUT_FOR_DELIVERY", "CANCELLED"];
    case "PROCESSING":
      return isPickup
        ? ["READY_FOR_PICKUP", "CANCELLED"]
        : ["OUT_FOR_DELIVERY", "CANCELLED"];
    case "READY_FOR_PICKUP":
      return isPickup ? ["COMPLETED", "CANCELLED"] : [];
    case "OUT_FOR_DELIVERY":
      return !isPickup ? ["COMPLETED", "CANCELLED"] : [];
    case "COMPLETED":
    case "CANCELLED":
    default:
      return [];
  }
}

export function isValidOrderStatusTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
  fulfillmentMethod: FulfillmentMethod
): boolean {
  if (currentStatus === nextStatus) return false;
  const allowed = getAllowedNextOrderStatuses(currentStatus, fulfillmentMethod);
  return allowed.includes(nextStatus as AdminOrderStatus);
}

export function getAllowedNextPaymentStatuses(
  currentPaymentStatus: PaymentStatus
): AdminPaymentStatus[] {
  switch (currentPaymentStatus) {
    case "UNPAID":
      return ["PENDING", "PAID", "FAILED"];
    case "PENDING":
      return ["PAID", "FAILED", "UNPAID"];
    case "PAID":
      return ["REFUNDED"];
    case "FAILED":
      return ["UNPAID", "PENDING", "PAID"];
    case "REFUNDED":
    default:
      return [];
  }
}

export function getOrderStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case "PENDING_CONFIRMATION":
      return "bg-warning-container text-on-warning-container";
    case "CONFIRMED":
    case "PROCESSING":
      return "bg-light-on-primary-container/60 text-light-primary";
    case "READY_FOR_PICKUP":
    case "OUT_FOR_DELIVERY":
      return "bg-light-secondary/15 text-light-secondary";
    case "COMPLETED":
      return "bg-success-container text-on-success-container";
    case "CANCELLED":
      return "bg-light-error-container text-light-on-error-container";
  }
}

export function getPaymentStatusBadgeClasses(status: PaymentStatus): string {
  switch (status) {
    case "PAID":
      return "bg-success-container text-on-success-container";
    case "UNPAID":
      return "bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant";
    case "PENDING":
      return "bg-warning-container text-on-warning-container";
    case "FAILED":
    case "REFUNDED":
      return "bg-light-error-container text-light-on-error-container";
  }
}
