import "server-only";
import {
  OrderStatus,
  PaymentStatus,
  Prisma,
  StockMovementType,
} from "@/generated/prisma/client";
import { getPrismaClient, isDatabaseConfigured } from "@/lib/db/prisma";
import type { AuthenticatedStaffUser } from "@/lib/auth/adminAuth";
import {
  getAllowedNextPaymentStatuses,
  isValidOrderStatusTransition,
  ORDER_STATUS_LABELS,
} from "@/lib/orders/orderLifecycle";
import { sendOrderStatusUpdateTelegramNotification } from "@/lib/services/notifications/telegramService";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import {
  ADMIN_ORDERS_QUERY_SCHEMA,
  type UPDATE_ORDER_PAYMENT_SCHEMA,
  type UPDATE_ORDER_STATUS_SCHEMA,
} from "@/lib/validation/admin";
import type { z } from "zod";

export type ValidatedAdminOrdersQuery = z.infer<typeof ADMIN_ORDERS_QUERY_SCHEMA>;

export interface AdminOrderListItem {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  fulfillmentMethod: "STORE_PICKUP" | "DELIVERY";
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  total: string;
  deliveryFeeConfirmed: boolean;
  itemCount: number;
  unitCount: number;
  createdAt: string;
}

export interface AdminOrdersListResult {
  items: AdminOrderListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  statusCounts: Record<string, number>;
}

export interface AdminOrderDetailView {
  id: string;
  orderNumber: string;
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
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  telegramNotificationStatus: string;
  telegramNotifiedAt: string | null;
  inventoryReleasedAt: string | null;
  inventoryDeductedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: Array<{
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
  }>;
  statusHistory: Array<{
    id: string;
    fromStatus: OrderStatus | null;
    toStatus: OrderStatus;
    paymentNote: string | null;
    note: string | null;
    changedByName: string;
    createdAt: string;
  }>;
  stockMovements: Array<{
    id: string;
    productId: string | null;
    productName: string | null;
    productSku: string | null;
    movementType: StockMovementType;
    quantityChanged: number;
    previousQuantity: number;
    newQuantity: number;
    previousReserved: number;
    newReserved: number;
    reason: string;
    actorName: string;
    createdAt: string;
  }>;
}

export async function listAdminOrders(
  rawQuery: Record<string, unknown>
): Promise<AdminOrdersListResult> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const query = ADMIN_ORDERS_QUERY_SCHEMA.parse(rawQuery);
  const prisma = getPrismaClient();

  const andConditions: Prisma.OrderWhereInput[] = [];

  if (query.status !== "ALL") {
    andConditions.push({ status: query.status });
  }
  if (query.paymentStatus !== "ALL") {
    andConditions.push({ paymentStatus: query.paymentStatus });
  }
  if (query.fulfillmentMethod !== "ALL") {
    andConditions.push({ fulfillmentMethod: query.fulfillmentMethod });
  }
  if (query.dateFrom) {
    const start = new Date(`${query.dateFrom}T00:00:00.000Z`);
    if (!Number.isNaN(start.getTime())) {
      andConditions.push({ createdAt: { gte: start } });
    }
  }
  if (query.dateTo) {
    const end = new Date(`${query.dateTo}T23:59:59.999Z`);
    if (!Number.isNaN(end.getTime())) {
      andConditions.push({ createdAt: { lte: end } });
    }
  }
  if (query.q) {
    const term = query.q;
    andConditions.push({
      OR: [
        { orderNumber: { contains: term, mode: "insensitive" } },
        { customerName: { contains: term, mode: "insensitive" } },
        { customerPhone: { contains: term, mode: "insensitive" } },
      ],
    });
  }

  const where: Prisma.OrderWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  let orderBy: Prisma.OrderOrderByWithRelationInput[];
  switch (query.sort) {
    case "oldest":
      orderBy = [{ createdAt: "asc" }];
      break;
    case "total-desc":
      orderBy = [{ total: "desc" }, { createdAt: "desc" }];
      break;
    case "total-asc":
      orderBy = [{ total: "asc" }, { createdAt: "desc" }];
      break;
    case "newest":
    default:
      orderBy = [{ createdAt: "desc" }];
      break;
  }

  const skip = (query.page - 1) * query.limit;

  const [total, rows, statusGroups] = await prisma.$transaction([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        customerPhone: true,
        customerEmail: true,
        fulfillmentMethod: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        total: true,
        deliveryFeeConfirmed: true,
        createdAt: true,
        items: { select: { quantity: true } },
      },
    }),
    prisma.order.groupBy({ by: ["status"], orderBy: { status: "asc" }, _count: { _all: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / query.limit));

  return {
    items: rows.map((row) => ({
      id: row.id,
      orderNumber: row.orderNumber,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      customerEmail: row.customerEmail,
      fulfillmentMethod: row.fulfillmentMethod,
      status: row.status,
      paymentStatus: row.paymentStatus,
      paymentMethod: row.paymentMethod,
      total: row.total.toFixed(2),
      deliveryFeeConfirmed: row.deliveryFeeConfirmed,
      itemCount: row.items.length,
      unitCount: row.items.reduce((sum, i) => sum + i.quantity, 0),
      createdAt: row.createdAt.toISOString(),
    })),
    total,
    page: query.page,
    limit: query.limit,
    totalPages,
    statusCounts: Object.fromEntries(statusGroups.map((group) => [group.status, typeof group._count === "object" ? group._count._all ?? 0 : 0])),
  };
}

export async function getAdminOrderDetail(
  orderId: string
): Promise<AdminOrderDetailView | null> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  if (!orderId || !/^[a-zA-Z0-9_-]{1,64}$/.test(orderId)) {
    return null;
  }

  const prisma = getPrismaClient();
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { orderBy: { createdAt: "asc" } },
      statusHistory: { orderBy: { createdAt: "desc" } },
      stockMovements: {
        orderBy: { createdAt: "desc" },
        include: {
          product: { select: { name: true, sku: true } },
        },
      },
    },
  });

  if (!order) return null;

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    fulfillmentMethod: order.fulfillmentMethod,
    deliveryCity: order.deliveryCity,
    deliveryArea: order.deliveryArea,
    deliveryDirections: order.deliveryDirections,
    deliveryAddress: order.deliveryAddress,
    customerNote: order.customerNote,
    subtotal: order.subtotal.toFixed(2),
    discountTotal: order.discountTotal.toFixed(2),
    deliveryFee:
      order.deliveryFee !== null ? order.deliveryFee.toFixed(2) : null,
    deliveryFeeConfirmed: order.deliveryFeeConfirmed,
    total: order.total.toFixed(2),
    currency: order.currency,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    telegramNotificationStatus: order.telegramNotificationStatus,
    telegramNotifiedAt: order.telegramNotifiedAt?.toISOString() ?? null,
    inventoryReleasedAt: order.inventoryReleasedAt?.toISOString() ?? null,
    inventoryDeductedAt: order.inventoryDeductedAt?.toISOString() ?? null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((item) => ({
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
    statusHistory: order.statusHistory.map((h) => ({
      id: h.id,
      fromStatus: h.fromStatus,
      toStatus: h.toStatus,
      paymentNote: h.paymentNote,
      note: h.note,
      changedByName: h.changedByName,
      createdAt: h.createdAt.toISOString(),
    })),
    stockMovements: order.stockMovements.map((m) => ({
      id: m.id,
      productId: m.productId,
      productName: m.product?.name ?? null,
      productSku: m.product?.sku ?? null,
      movementType: m.movementType,
      quantityChanged: m.quantityChanged,
      previousQuantity: m.previousQuantity,
      newQuantity: m.newQuantity,
      previousReserved: m.previousReserved,
      newReserved: m.newReserved,
      reason: m.reason,
      actorName: m.actorName,
      createdAt: m.createdAt.toISOString(),
    })),
  };
}

export async function updateAdminOrderStatus(params: {
  orderId: string;
  input: z.infer<typeof UPDATE_ORDER_STATUS_SCHEMA>;
  actor: AuthenticatedStaffUser;
}): Promise<{
  order: AdminOrderDetailView;
  telegramNotified: boolean;
}> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const prisma = getPrismaClient();
  const { orderId, input, actor } = params;
  const cleanNote = input.note.trim() || null;

  const txResult = await prisma.$transaction(
    async (tx) => {
      // Lock order row to prevent concurrent duplicate cancellations or status races
      const lockedOrders = await tx.$queryRaw<
        Array<{
          id: string;
          orderNumber: string;
          status: OrderStatus;
          fulfillmentMethod: "STORE_PICKUP" | "DELIVERY";
          customerName: string;
          customerPhone: string;
          total: Prisma.Decimal;
          inventoryReleasedAt: Date | null;
          inventoryDeductedAt: Date | null;
          lastTelegramStatusNotified: OrderStatus | null;
        }>
      >`
        SELECT
          "id",
          "orderNumber",
          "status",
          "fulfillmentMethod",
          "customerName",
          "customerPhone",
          "total",
          "inventoryReleasedAt",
          "inventoryDeductedAt",
          "lastTelegramStatusNotified"
        FROM "Order"
        WHERE "id" = ${orderId}
        FOR UPDATE
      `;

      const locked = lockedOrders[0];
      if (!locked) {
        throw new AdminOperationError(404, "ORDER_NOT_FOUND", "Order not found.");
      }

      const nextStatus = input.nextStatus as OrderStatus;

      if (locked.status === nextStatus) {
        throw new AdminOperationError(
          409,
          "ALREADY_IN_STATUS",
          `Order #${locked.orderNumber} is already ${ORDER_STATUS_LABELS[nextStatus]}.`
        );
      }

      if (
        !isValidOrderStatusTransition(
          locked.status,
          nextStatus,
          locked.fulfillmentMethod
        )
      ) {
        throw new AdminOperationError(
          409,
          "INVALID_STATUS_TRANSITION",
          `Cannot transition ${
            locked.fulfillmentMethod === "STORE_PICKUP"
              ? "Store Pickup"
              : "Delivery"
          } order from ${ORDER_STATUS_LABELS[locked.status]} to ${
            ORDER_STATUS_LABELS[nextStatus]
          }.`
        );
      }

      const now = new Date();
      let setReleasedAt: Date | undefined;
      let setDeductedAt: Date | undefined;

      if (nextStatus === OrderStatus.CANCELLED) {
        if (locked.inventoryReleasedAt !== null || locked.inventoryDeductedAt !== null) {
          throw new AdminOperationError(
            409,
            "INVENTORY_ALREADY_FINALIZED",
            `Inventory for order #${locked.orderNumber} has already been finalized.`
          );
        }

        const orderItems = await tx.orderItem.findMany({
          where: { orderId },
          select: {
            productId: true,
            productName: true,
            quantity: true,
            isOnRequest: true,
          },
          orderBy: { productId: "asc" },
        });

        for (const item of orderItems) {
          if (!item.productId || item.isOnRequest) continue;

          const updatedInv = await tx.$queryRaw<
            Array<{ quantity: number; reservedQuantity: number }>
          >`
            UPDATE "Inventory"
            SET "reservedQuantity" = "reservedQuantity" - ${item.quantity},
                "updatedAt" = NOW()
            WHERE "productId" = ${item.productId}
              AND "reservedQuantity" >= ${item.quantity}
            RETURNING "quantity", "reservedQuantity"
          `;

          if (updatedInv.length !== 1) {
            throw new AdminOperationError(
              409,
              "RESERVATION_MISMATCH",
              `Cannot release ${item.quantity} reserved units for ${item.productName}: reserved stock mismatch.`
            );
          }

          const row = updatedInv[0];
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              orderId,
              staffUserId: actor.id,
              actorName: actor.name,
              movementType: StockMovementType.ORDER_CANCELLED_RELEASE,
              quantityChanged: 0,
              previousQuantity: row.quantity,
              newQuantity: row.quantity,
              previousReserved: row.reservedQuantity + item.quantity,
              newReserved: row.reservedQuantity,
              reason: `Released ${item.quantity} reserved unit${
                item.quantity === 1 ? "" : "s"
              } from cancelled order #${locked.orderNumber}${
                cleanNote ? ` (${cleanNote})` : ""
              }`,
            },
          });
        }

        setReleasedAt = now;
      } else if (nextStatus === OrderStatus.COMPLETED) {
        if (locked.inventoryDeductedAt !== null || locked.inventoryReleasedAt !== null) {
          throw new AdminOperationError(
            409,
            "INVENTORY_ALREADY_FINALIZED",
            `Inventory for order #${locked.orderNumber} has already been finalized.`
          );
        }

        const orderItems = await tx.orderItem.findMany({
          where: { orderId },
          select: {
            productId: true,
            productName: true,
            quantity: true,
            isOnRequest: true,
          },
          orderBy: { productId: "asc" },
        });

        for (const item of orderItems) {
          if (!item.productId || item.isOnRequest) continue;

          const updatedInv = await tx.$queryRaw<
            Array<{ quantity: number; reservedQuantity: number }>
          >`
            UPDATE "Inventory"
            SET "quantity" = "quantity" - ${item.quantity},
                "reservedQuantity" = "reservedQuantity" - ${item.quantity},
                "updatedAt" = NOW()
            WHERE "productId" = ${item.productId}
              AND "quantity" >= ${item.quantity}
              AND "reservedQuantity" >= ${item.quantity}
            RETURNING "quantity", "reservedQuantity"
          `;

          if (updatedInv.length !== 1) {
            throw new AdminOperationError(
              409,
              "STOCK_FULFILLMENT_MISMATCH",
              `Cannot complete fulfillment for ${item.productName}: insufficient physical or reserved stock.`
            );
          }

          const row = updatedInv[0];
          await tx.stockMovement.create({
            data: {
              productId: item.productId,
              orderId,
              staffUserId: actor.id,
              actorName: actor.name,
              movementType: StockMovementType.ORDER_FULFILLED,
              quantityChanged: -item.quantity,
              previousQuantity: row.quantity + item.quantity,
              newQuantity: row.quantity,
              previousReserved: row.reservedQuantity + item.quantity,
              newReserved: row.reservedQuantity,
              reason: `Fulfilled ${item.quantity} unit${
                item.quantity === 1 ? "" : "s"
              } for completed order #${locked.orderNumber}`,
            },
          });
        }

        setDeductedAt = now;
      }

      await tx.order.update({
        where: { id: orderId },
        data: {
          status: nextStatus,
          ...(setReleasedAt ? { inventoryReleasedAt: setReleasedAt } : {}),
          ...(setDeductedAt ? { inventoryDeductedAt: setDeductedAt } : {}),
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: locked.status,
          toStatus: nextStatus,
          note: cleanNote,
          changedById: actor.id,
          changedByName: actor.name,
        },
      });

      return {
        orderNumber: locked.orderNumber,
        fromStatus: locked.status,
        toStatus: nextStatus,
        customerName: locked.customerName,
        customerPhone: locked.customerPhone,
        fulfillmentMethod: locked.fulfillmentMethod,
        total: locked.total.toFixed(2),
        shouldNotifyTelegram:
          input.notifyTelegram && locked.lastTelegramStatusNotified !== nextStatus,
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      maxWait: 5000,
      timeout: 15000,
    }
  );

  let telegramNotified = false;
  if (txResult.shouldNotifyTelegram) {
    const tgResult = await sendOrderStatusUpdateTelegramNotification({
      orderNumber: txResult.orderNumber,
      fromStatus: ORDER_STATUS_LABELS[txResult.fromStatus],
      toStatus: ORDER_STATUS_LABELS[txResult.toStatus],
      customerName: txResult.customerName,
      customerPhone: txResult.customerPhone,
      fulfillmentMethod: txResult.fulfillmentMethod,
      total: txResult.total,
      updatedByName: actor.name,
      note: cleanNote,
    });

    if (tgResult.ok) {
      telegramNotified = true;
      await prisma.order.update({
        where: { id: orderId },
        data: { lastTelegramStatusNotified: txResult.toStatus },
      });
    }
  }

  const updatedDetail = await getAdminOrderDetail(orderId);
  if (!updatedDetail) {
    throw new AdminOperationError(404, "ORDER_NOT_FOUND", "Order not found.");
  }

  return { order: updatedDetail, telegramNotified };
}

export async function updateAdminOrderPaymentStatus(params: {
  orderId: string;
  input: z.infer<typeof UPDATE_ORDER_PAYMENT_SCHEMA>;
  actor: AuthenticatedStaffUser;
}): Promise<AdminOrderDetailView> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const prisma = getPrismaClient();
  const { orderId, input, actor } = params;
  const cleanNote = input.note.trim() || null;

  await prisma.$transaction(async (tx) => {
    const lockedOrders = await tx.$queryRaw<
      Array<{
        id: string;
        orderNumber: string;
        status: OrderStatus;
        paymentStatus: PaymentStatus;
      }>
    >`
      SELECT "id", "orderNumber", "status", "paymentStatus"
      FROM "Order"
      WHERE "id" = ${orderId}
      FOR UPDATE
    `;

    const locked = lockedOrders[0];
    if (!locked) {
      throw new AdminOperationError(404, "ORDER_NOT_FOUND", "Order not found.");
    }

    const nextPaymentStatus = input.paymentStatus as PaymentStatus;
    const allowed = getAllowedNextPaymentStatuses(locked.paymentStatus);
    if (!allowed.includes(nextPaymentStatus)) {
      throw new AdminOperationError(
        409,
        "INVALID_PAYMENT_TRANSITION",
        `Cannot change payment status from ${locked.paymentStatus} to ${nextPaymentStatus}.`
      );
    }

    await tx.order.update({
      where: { id: orderId },
      data: { paymentStatus: nextPaymentStatus },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        fromStatus: locked.status,
        toStatus: locked.status,
        paymentNote: `Payment: ${locked.paymentStatus} → ${nextPaymentStatus}`,
        note: cleanNote,
        changedById: actor.id,
        changedByName: actor.name,
      },
    });
  });

  const detail = await getAdminOrderDetail(orderId);
  if (!detail) {
    throw new AdminOperationError(404, "ORDER_NOT_FOUND", "Order not found.");
  }
  return detail;
}
