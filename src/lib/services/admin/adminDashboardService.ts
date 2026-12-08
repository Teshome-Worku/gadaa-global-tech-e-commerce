import "server-only";
import { OrderStatus } from "@/generated/prisma/client";
import { getPrismaClient, isDatabaseConfigured } from "@/lib/db/prisma";

export interface AdminDashboardMetrics {
  orders: {
    total: number;
    pendingConfirmation: number;
    confirmed: number;
    processing: number;
    readyOrOutForDelivery: number;
    completed: number;
    cancelled: number;
    totalOrderValue: string;
  };
  inventory: {
    totalProducts: number;
    inStockProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    onRequestProducts: number;
  };
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    fulfillmentMethod: "STORE_PICKUP" | "DELIVERY";
    status: OrderStatus;
    paymentStatus: string;
    total: string;
    itemCount: number;
    createdAt: string;
  }>;
  attentionProducts: Array<{
    productId: string;
    name: string;
    sku: string;
    categoryName: string;
    imageUrl: string;
    quantity: number;
    reservedQuantity: number;
    availableQuantity: number;
    lowStockThreshold: number;
    availableOnRequest: boolean;
    stockStatus: "LOW_STOCK" | "OUT_OF_STOCK";
  }>;
}

export interface AdminOrderTrendPoint {
  date: string;
  count: number;
  orderValue: string;
}

export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const prisma = getPrismaClient();

  const [orderStatusGroups, orderValue, inventoryRows, recentOrders] = await Promise.all([
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.product.findMany({
      select: {
        id: true,
        name: true,
        sku: true,
        category: { select: { name: true } },
        images: {
          where: { isPrimary: true },
          take: 1,
          select: { imageUrl: true },
          orderBy: { sortOrder: "asc" },
        },
        inventory: {
          select: {
            quantity: true,
            reservedQuantity: true,
            lowStockThreshold: true,
            availableOnRequest: true,
          },
        },
      },
    }),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        customerPhone: true,
        fulfillmentMethod: true,
        status: true,
        paymentStatus: true,
        total: true,
        createdAt: true,
        _count: { select: { items: true } },
      },
    }),
  ]);

  const countByStatus = new Map<OrderStatus, number>();
  let totalOrders = 0;
  for (const row of orderStatusGroups) {
    countByStatus.set(row.status, row._count._all);
    totalOrders += row._count._all;
  }

  let inStockProducts = 0;
  let lowStockProducts = 0;
  let outOfStockProducts = 0;
  let onRequestProducts = 0;

  const attentionProducts: AdminDashboardMetrics["attentionProducts"] = [];

  for (const prod of inventoryRows) {
    const qty = prod.inventory?.quantity ?? 0;
    const reserved = prod.inventory?.reservedQuantity ?? 0;
    const threshold = prod.inventory?.lowStockThreshold ?? 3;
    const onReq = prod.inventory?.availableOnRequest ?? false;
    const available = Math.max(0, qty - reserved);

    if (available > 0) {
      inStockProducts += 1;
      if (threshold > 0 && available <= threshold) {
        lowStockProducts += 1;
        attentionProducts.push({
          productId: prod.id,
          name: prod.name,
          sku: prod.sku,
          categoryName: prod.category.name,
          imageUrl: prod.images[0]?.imageUrl ?? "/images/gadaa-logo.png",
          quantity: qty,
          reservedQuantity: reserved,
          availableQuantity: available,
          lowStockThreshold: threshold,
          availableOnRequest: onReq,
          stockStatus: "LOW_STOCK",
        });
      }
    } else if (onReq) {
      onRequestProducts += 1;
    } else {
      outOfStockProducts += 1;
      attentionProducts.push({
        productId: prod.id,
        name: prod.name,
        sku: prod.sku,
        categoryName: prod.category.name,
        imageUrl: prod.images[0]?.imageUrl ?? "/images/gadaa-logo.png",
        quantity: qty,
        reservedQuantity: reserved,
        availableQuantity: 0,
        lowStockThreshold: threshold,
        availableOnRequest: false,
        stockStatus: "OUT_OF_STOCK",
      });
    }
  }

  attentionProducts.sort((a, b) => {
    if (a.stockStatus !== b.stockStatus) {
      return a.stockStatus === "OUT_OF_STOCK" ? -1 : 1;
    }
    return a.availableQuantity - b.availableQuantity;
  });

  return {
    orders: {
      total: totalOrders,
      pendingConfirmation: countByStatus.get(OrderStatus.PENDING_CONFIRMATION) ?? 0,
      confirmed: countByStatus.get(OrderStatus.CONFIRMED) ?? 0,
      processing: countByStatus.get(OrderStatus.PROCESSING) ?? 0,
      readyOrOutForDelivery:
        (countByStatus.get(OrderStatus.READY_FOR_PICKUP) ?? 0) +
        (countByStatus.get(OrderStatus.OUT_FOR_DELIVERY) ?? 0),
      completed: countByStatus.get(OrderStatus.COMPLETED) ?? 0,
      cancelled: countByStatus.get(OrderStatus.CANCELLED) ?? 0,
      totalOrderValue: orderValue._sum.total?.toFixed(2) ?? "0.00",
    },
    inventory: {
      totalProducts: inventoryRows.length,
      inStockProducts,
      lowStockProducts,
      outOfStockProducts,
      onRequestProducts,
    },
    recentOrders: recentOrders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      fulfillmentMethod: o.fulfillmentMethod,
      status: o.status,
      paymentStatus: o.paymentStatus,
      total: o.total.toFixed(2),
      itemCount: o._count.items,
      createdAt: o.createdAt.toISOString(),
    })),
    attentionProducts: attentionProducts.slice(0, 8),
  };
}

export async function getAdminOrderTrend(range: "7" | "30" | "90" | "all") {
  if (!isDatabaseConfigured()) throw new Error("Database connection is not configured.");
  const prisma = getPrismaClient();
  const rows = range === "all"
    ? await prisma.$queryRaw<Array<{ day: string; count: bigint; orderValue: string }>>`
        WITH bounds AS (SELECT COALESCE(MIN(DATE("createdAt")), CURRENT_DATE) AS first_day FROM "Order")
        SELECT TO_CHAR(d.day::date, 'YYYY-MM-DD') AS day, COUNT(o.id)::bigint AS count,
               COALESCE(SUM(o.total), 0)::text AS "orderValue"
        FROM bounds b
        CROSS JOIN LATERAL generate_series(b.first_day::timestamp, CURRENT_DATE::timestamp, INTERVAL '1 day') AS d(day)
        LEFT JOIN "Order" o ON DATE(o."createdAt") = d.day::date
        WHERE EXISTS (SELECT 1 FROM "Order")
        GROUP BY d.day ORDER BY d.day ASC`
    : await prisma.$queryRaw<Array<{ day: string; count: bigint; orderValue: string }>>`
        SELECT TO_CHAR(d.day::date, 'YYYY-MM-DD') AS day, COUNT(o.id)::bigint AS count,
               COALESCE(SUM(o.total), 0)::text AS "orderValue"
        FROM generate_series((CURRENT_DATE - ((${Number(range)} - 1) * INTERVAL '1 day'))::timestamp, CURRENT_DATE::timestamp, INTERVAL '1 day') AS d(day)
        LEFT JOIN "Order" o ON DATE(o."createdAt") = d.day::date
        GROUP BY d.day ORDER BY d.day ASC`;
  return rows.map((row) => ({
    date: row.day,
    count: Number(row.count),
    orderValue: row.orderValue,
  }));
}
