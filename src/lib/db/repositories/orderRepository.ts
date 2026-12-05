import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { getPrismaClient } from "@/lib/db/prisma";

const orderConfirmationSelect = {
  id: true,
  orderNumber: true,
  confirmationToken: true,
  customerName: true,
  customerPhone: true,
  customerEmail: true,
  fulfillmentMethod: true,
  deliveryCity: true,
  deliveryArea: true,
  deliveryDirections: true,
  deliveryAddress: true,
  customerNote: true,
  subtotal: true,
  discountTotal: true,
  deliveryFee: true,
  deliveryFeeConfirmed: true,
  total: true,
  currency: true,
  status: true,
  paymentStatus: true,
  paymentMethod: true,
  telegramNotificationStatus: true,
  telegramNotifiedAt: true,
  telegramRetryCount: true,
  createdAt: true,
  items: {
    select: {
      id: true,
      productId: true,
      productName: true,
      productSku: true,
      productSlug: true,
      productImage: true,
      unitPrice: true,
      originalUnitPrice: true,
      quantity: true,
      lineTotal: true,
      isOnRequest: true,
    },
    orderBy: { createdAt: "asc" as const },
  },
} satisfies Prisma.OrderSelect;

export type OrderRecordWithItems = Prisma.OrderGetPayload<{
  select: typeof orderConfirmationSelect;
}>;

export interface PublicOrderItemView {
  id: string;
  productId: string | null;
  productName: string;
  productSku: string | null;
  productSlug: string | null;
  productImage: string | null;
  unitPrice: string;
  originalUnitPrice: string | null;
  quantity: number;
  lineTotal: string;
  isOnRequest: boolean;
}

export interface PublicOrderConfirmation {
  orderNumber: string;
  confirmationToken: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  fulfillmentMethod: "STORE_PICKUP" | "DELIVERY";
  deliveryCity: string | null;
  deliveryArea: string | null;
  deliveryDirections: string | null;
  deliveryAddress: string | null;
  customerNote: string | null;
  subtotal: string;
  discountTotal: string;
  deliveryFee: string | null;
  deliveryFeeConfirmed: boolean;
  total: string;
  currency: string;
  status:
    | "PENDING_CONFIRMATION"
    | "CONFIRMED"
    | "PROCESSING"
    | "READY_FOR_PICKUP"
    | "OUT_FOR_DELIVERY"
    | "COMPLETED"
    | "CANCELLED";
  paymentStatus: "UNPAID" | "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  paymentMethod: "PAY_LATER" | "CHAPA";
  createdAt: string;
  items: PublicOrderItemView[];
}

export function mapOrderRecordToPublicConfirmation(
  row: OrderRecordWithItems
): PublicOrderConfirmation {
  return {
    orderNumber: row.orderNumber,
    confirmationToken: row.confirmationToken,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail,
    fulfillmentMethod: row.fulfillmentMethod,
    deliveryCity: row.deliveryCity,
    deliveryArea: row.deliveryArea,
    deliveryDirections: row.deliveryDirections,
    deliveryAddress: row.deliveryAddress,
    customerNote: row.customerNote,
    subtotal: row.subtotal.toFixed(2),
    discountTotal: row.discountTotal.toFixed(2),
    deliveryFee: row.deliveryFee !== null ? row.deliveryFee.toFixed(2) : null,
    deliveryFeeConfirmed: row.deliveryFeeConfirmed,
    total: row.total.toFixed(2),
    currency: row.currency,
    status: row.status,
    paymentStatus: row.paymentStatus,
    paymentMethod: row.paymentMethod,
    createdAt: row.createdAt.toISOString(),
    items: row.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      productSku: item.productSku,
      productSlug: item.productSlug,
      productImage: item.productImage,
      unitPrice: item.unitPrice.toFixed(2),
      originalUnitPrice:
        item.originalUnitPrice !== null
          ? item.originalUnitPrice.toFixed(2)
          : null,
      quantity: item.quantity,
      lineTotal: item.lineTotal.toFixed(2),
      isOnRequest: item.isOnRequest,
    })),
  };
}

export const ORDER_CONFIRMATION_SELECT = orderConfirmationSelect;

export async function findOrderByIdempotencyKey(
  idempotencyKey: string
): Promise<OrderRecordWithItems | null> {
  const prisma = getPrismaClient();
  return prisma.order.findUnique({
    where: { idempotencyKey },
    select: orderConfirmationSelect,
  });
}

export async function findOrderByConfirmationToken(
  confirmationToken: string
): Promise<PublicOrderConfirmation | null> {
  if (!confirmationToken || !/^[a-zA-Z0-9_-]{16,128}$/.test(confirmationToken)) {
    return null;
  }

  const prisma = getPrismaClient();
  const row = await prisma.order.findUnique({
    where: { confirmationToken },
    select: orderConfirmationSelect,
  });

  if (!row) return null;
  return mapOrderRecordToPublicConfirmation(row);
}

export async function findOrderForTelegramRetry(
  orderNumber: string
): Promise<OrderRecordWithItems | null> {
  const prisma = getPrismaClient();
  return prisma.order.findUnique({
    where: { orderNumber },
    select: orderConfirmationSelect,
  });
}

export async function updateOrderTelegramStatus(params: {
  orderId: string;
  status: "SENT" | "FAILED" | "SKIPPED_UNCONFIGURED";
  error?: string;
  incrementRetry?: boolean;
}): Promise<void> {
  const prisma = getPrismaClient();
  await prisma.order.update({
    where: { id: params.orderId },
    data: {
      telegramNotificationStatus: params.status,
      telegramNotifiedAt: params.status === "SENT" ? new Date() : undefined,
      telegramLastError: params.error ? params.error.slice(0, 500) : null,
      ...(params.incrementRetry
        ? { telegramRetryCount: { increment: 1 } }
        : {}),
    },
  });
}
