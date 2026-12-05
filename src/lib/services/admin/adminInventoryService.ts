import "server-only";
import { Prisma, StockMovementType } from "@/generated/prisma/client";
import { getPrismaClient, isDatabaseConfigured } from "@/lib/db/prisma";
import type { AuthenticatedStaffUser } from "@/lib/auth/adminAuth";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import {
  ADMIN_INVENTORY_QUERY_SCHEMA,
  type ADJUST_STOCK_SCHEMA,
  type UPDATE_INVENTORY_SETTINGS_SCHEMA,
} from "@/lib/validation/admin";
import type { z } from "zod";

export type InventoryStockStatus =
  | "IN_STOCK"
  | "LOW_STOCK"
  | "OUT_OF_STOCK"
  | "ON_REQUEST";

export interface AdminInventoryRow {
  productId: string;
  sku: string;
  slug: string;
  name: string;
  categoryName: string;
  categorySlug: string;
  brandName: string;
  imageUrl: string;
  price: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
  availableOnRequest: boolean;
  stockStatus: InventoryStockStatus;
  updatedAt: string;
}

export interface AdminInventoryListResult {
  items: AdminInventoryRow[];
  categories: Array<{ slug: string; name: string }>;
  counts: {
    totalProducts: number;
    inStock: number;
    lowStock: number;
    outOfStock: number;
    onRequest: number;
  };
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StockMovementRow {
  id: string;
  productId: string | null;
  productName: string | null;
  productSku: string | null;
  orderId: string | null;
  orderNumber: string | null;
  actorName: string;
  movementType: StockMovementType;
  quantityChanged: number;
  previousQuantity: number;
  newQuantity: number;
  previousReserved: number;
  newReserved: number;
  reason: string;
  createdAt: string;
}

export function deriveInventoryRowStatus(inv: {
  quantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  availableOnRequest: boolean;
}): InventoryStockStatus {
  const available = Math.max(0, inv.quantity - inv.reservedQuantity);
  if (available > 0) {
    if (inv.lowStockThreshold > 0 && available <= inv.lowStockThreshold) {
      return "LOW_STOCK";
    }
    return "IN_STOCK";
  }
  return inv.availableOnRequest ? "ON_REQUEST" : "OUT_OF_STOCK";
}

export async function listAdminInventory(
  rawQuery: Record<string, unknown>
): Promise<AdminInventoryListResult> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const query = ADMIN_INVENTORY_QUERY_SCHEMA.parse(rawQuery);
  const prisma = getPrismaClient();

  const [productRows, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        ...(query.category !== "ALL"
          ? { category: { slug: query.category } }
          : {}),
        ...(query.q
          ? {
              OR: [
                { name: { contains: query.q, mode: "insensitive" } },
                { shortName: { contains: query.q, mode: "insensitive" } },
                { sku: { contains: query.q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        sku: true,
        slug: true,
        name: true,
        price: true,
        category: { select: { slug: true, name: true } },
        brand: { select: { name: true } },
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
            updatedAt: true,
          },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { slug: true, name: true },
    }),
  ]);

  const counts = {
    totalProducts: 0,
    inStock: 0,
    lowStock: 0,
    outOfStock: 0,
    onRequest: 0,
  };

  const mapped: AdminInventoryRow[] = productRows.map((prod) => {
    const qty = prod.inventory?.quantity ?? 0;
    const reserved = prod.inventory?.reservedQuantity ?? 0;
    const threshold = prod.inventory?.lowStockThreshold ?? 3;
    const availableOnRequest = prod.inventory?.availableOnRequest ?? false;
    const available = Math.max(0, qty - reserved);
    const stockStatus = deriveInventoryRowStatus({
      quantity: qty,
      reservedQuantity: reserved,
      lowStockThreshold: threshold,
      availableOnRequest,
    });

    counts.totalProducts += 1;
    if (stockStatus === "IN_STOCK") counts.inStock += 1;
    else if (stockStatus === "LOW_STOCK") counts.lowStock += 1;
    else if (stockStatus === "OUT_OF_STOCK") counts.outOfStock += 1;
    else if (stockStatus === "ON_REQUEST") counts.onRequest += 1;

    return {
      productId: prod.id,
      sku: prod.sku,
      slug: prod.slug,
      name: prod.name,
      categoryName: prod.category.name,
      categorySlug: prod.category.slug,
      brandName: prod.brand.name,
      imageUrl: prod.images[0]?.imageUrl ?? "/images/gadaa-logo.png",
      price: prod.price.toFixed(2),
      quantity: qty,
      reservedQuantity: reserved,
      availableQuantity: available,
      lowStockThreshold: threshold,
      availableOnRequest,
      stockStatus,
      updatedAt: (prod.inventory?.updatedAt ?? new Date()).toISOString(),
    };
  });

  const filtered =
    query.stockStatus === "ALL"
      ? mapped
      : mapped.filter((row) => row.stockStatus === query.stockStatus);

  filtered.sort((a, b) => {
    switch (query.sort) {
      case "stock-asc":
        return a.quantity - b.quantity || a.name.localeCompare(b.name);
      case "stock-desc":
        return b.quantity - a.quantity || a.name.localeCompare(b.name);
      case "available-desc":
        return b.availableQuantity - a.availableQuantity || a.name.localeCompare(b.name);
      case "name-asc":
        return a.name.localeCompare(b.name);
      case "available-asc":
      default:
        return a.availableQuantity - b.availableQuantity || a.name.localeCompare(b.name);
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / query.limit));
  const safePage = Math.min(query.page, totalPages);
  const start = (safePage - 1) * query.limit;

  return {
    items: filtered.slice(start, start + query.limit),
    categories,
    counts,
    total,
    page: safePage,
    limit: query.limit,
    totalPages,
  };
}

export async function adjustProductStock(params: {
  input: z.infer<typeof ADJUST_STOCK_SCHEMA>;
  actor: AuthenticatedStaffUser;
}): Promise<AdminInventoryRow> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const prisma = getPrismaClient();
  const { input, actor } = params;

  await prisma.$transaction(
    async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: input.productId },
        select: { id: true, name: true },
      });

      if (!product) {
        throw new AdminOperationError(
          404,
          "PRODUCT_NOT_FOUND",
          "Product not found."
        );
      }

      const lockedRows = await tx.$queryRaw<
        Array<{
          id: string;
          quantity: number;
          reservedQuantity: number;
        }>
      >`
        SELECT "id", "quantity", "reservedQuantity"
        FROM "Inventory"
        WHERE "productId" = ${input.productId}
        FOR UPDATE
      `;

      const current = lockedRows[0];
      if (!current) {
        throw new AdminOperationError(
          404,
          "INVENTORY_NOT_FOUND",
          `Inventory record missing for ${product.name}.`
        );
      }

      const newQuantity = current.quantity + input.adjustmentDelta;
      if (newQuantity < 0) {
        throw new AdminOperationError(
          400,
          "NEGATIVE_STOCK_NOT_ALLOWED",
          `Cannot reduce stock below 0 (current physical stock is ${current.quantity}, adjustment is ${input.adjustmentDelta}).`
        );
      }

      if (newQuantity < current.reservedQuantity) {
        throw new AdminOperationError(
          409,
          "RESERVED_STOCK_CONFLICT",
          `Cannot reduce physical stock to ${newQuantity} because ${current.reservedQuantity} unit${
            current.reservedQuantity === 1 ? " is" : "s are"
          } currently reserved for active orders.`
        );
      }

      await tx.inventory.update({
        where: { id: current.id },
        data: { quantity: newQuantity },
      });

      await tx.stockMovement.create({
        data: {
          productId: input.productId,
          staffUserId: actor.id,
          actorName: actor.name,
          movementType: input.movementType as StockMovementType,
          quantityChanged: input.adjustmentDelta,
          previousQuantity: current.quantity,
          newQuantity,
          previousReserved: current.reservedQuantity,
          newReserved: current.reservedQuantity,
          reason: input.reason.trim(),
        },
      });
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      maxWait: 5000,
      timeout: 15000,
    }
  );

  const updated = await prisma.product.findUnique({
    where: { id: input.productId },
    select: {
      id: true,
      sku: true,
      slug: true,
      name: true,
      price: true,
      category: { select: { slug: true, name: true } },
      brand: { select: { name: true } },
      images: {
        where: { isPrimary: true },
        take: 1,
        select: { imageUrl: true },
        orderBy: { sortOrder: "asc" },
      },
      inventory: true,
    },
  });

  if (!updated || !updated.inventory) {
    throw new AdminOperationError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }

  const inv = updated.inventory;
  return {
    productId: updated.id,
    sku: updated.sku,
    slug: updated.slug,
    name: updated.name,
    categoryName: updated.category.name,
    categorySlug: updated.category.slug,
    brandName: updated.brand.name,
    imageUrl: updated.images[0]?.imageUrl ?? "/images/gadaa-logo.png",
    price: updated.price.toFixed(2),
    quantity: inv.quantity,
    reservedQuantity: inv.reservedQuantity,
    availableQuantity: Math.max(0, inv.quantity - inv.reservedQuantity),
    lowStockThreshold: inv.lowStockThreshold,
    availableOnRequest: inv.availableOnRequest,
    stockStatus: deriveInventoryRowStatus(inv),
    updatedAt: inv.updatedAt.toISOString(),
  };
}

export async function updateProductInventorySettings(params: {
  input: z.infer<typeof UPDATE_INVENTORY_SETTINGS_SCHEMA>;
}): Promise<{
  productId: string;
  lowStockThreshold: number;
  availableOnRequest: boolean;
}> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const prisma = getPrismaClient();
  const { input } = params;

  const existing = await prisma.inventory.findUnique({
    where: { productId: input.productId },
    select: { id: true },
  });

  if (!existing) {
    throw new AdminOperationError(
      404,
      "INVENTORY_NOT_FOUND",
      "Inventory record not found for product."
    );
  }

  const updated = await prisma.inventory.update({
    where: { productId: input.productId },
    data: {
      lowStockThreshold: input.lowStockThreshold,
      ...(typeof input.availableOnRequest === "boolean"
        ? { availableOnRequest: input.availableOnRequest }
        : {}),
    },
    select: {
      productId: true,
      lowStockThreshold: true,
      availableOnRequest: true,
    },
  });

  return updated;
}

export async function listStockMovements(params: {
  productId?: string;
  movementType?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: StockMovementRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database connection is not configured.");
  }

  const prisma = getPrismaClient();
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(5, params.limit ?? 20));
  const skip = (page - 1) * limit;

  const where: Prisma.StockMovementWhereInput = {
    ...(params.productId && params.productId !== "ALL"
      ? { productId: params.productId }
      : {}),
    ...(params.movementType && params.movementType !== "ALL"
      ? { movementType: params.movementType as StockMovementType }
      : {}),
  };

  const [total, rows] = await prisma.$transaction([
    prisma.stockMovement.count({ where }),
    prisma.stockMovement.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        product: { select: { name: true, sku: true } },
        order: { select: { orderNumber: true } },
      },
    }),
  ]);

  return {
    items: rows.map((r) => ({
      id: r.id,
      productId: r.productId,
      productName: r.product?.name ?? null,
      productSku: r.product?.sku ?? null,
      orderId: r.orderId,
      orderNumber: r.order?.orderNumber ?? null,
      actorName: r.actorName,
      movementType: r.movementType,
      quantityChanged: r.quantityChanged,
      previousQuantity: r.previousQuantity,
      newQuantity: r.newQuantity,
      previousReserved: r.previousReserved,
      newReserved: r.newReserved,
      reason: r.reason,
      createdAt: r.createdAt.toISOString(),
    })),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
