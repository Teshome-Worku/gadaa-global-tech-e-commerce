import "server-only";
import crypto from "node:crypto";
import {
  FulfillmentMethod,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  ProductStatus,
  StockMovementType,
} from "@/generated/prisma/client";
import { getPrismaClient, isDatabaseConfigured } from "@/lib/db/prisma";
import {
  findOrderByIdempotencyKey,
  findOrderForTelegramRetry,
  mapOrderRecordToPublicConfirmation,
  ORDER_CONFIRMATION_SELECT,
  updateOrderTelegramStatus,
  type OrderRecordWithItems,
  type PublicOrderConfirmation,
} from "@/lib/db/repositories/orderRepository";
import {
  multiplyPriceSantim,
  santimToDecimalString,
  sumSantim,
  toSantim,
} from "@/lib/money";
import {
  sendOrderTelegramNotification,
  type TelegramOrderNotificationPayload,
  type TelegramSendResult,
} from "@/lib/services/notifications/telegramService";
import {
  MAX_CART_LINE_QUANTITY,
  MAX_REQUEST_ORDER_QUANTITY,
} from "@/lib/types/catalog";
import {
  formatDeliveryAddress,
  normalizeCheckoutPhone,
  type ValidatedCheckoutOrderInput,
} from "@/lib/validation/checkout";

export type CheckoutErrorCode =
  | "DATABASE_NOT_CONFIGURED"
  | "EMPTY_CART"
  | "PRODUCT_UNAVAILABLE"
  | "OUT_OF_STOCK"
  | "INSUFFICIENT_STOCK";

export class CheckoutOrderError extends Error {
  public readonly code: CheckoutErrorCode;
  public readonly statusCode: number;
  public readonly productId?: string;
  public readonly availableQuantity?: number;

  constructor(
    code: CheckoutErrorCode,
    statusCode: number,
    message: string,
    details?: { productId?: string; availableQuantity?: number }
  ) {
    super(message);
    this.name = "CheckoutOrderError";
    this.code = code;
    this.statusCode = statusCode;
    this.productId = details?.productId;
    this.availableQuantity = details?.availableQuantity;
  }
}

export interface PlaceOrderResult {
  order: PublicOrderConfirmation;
  purchasedItems: Array<{ productId: string; quantity: number }>;
  idempotentReplay: boolean;
  telegramNotification: TelegramSendResult;
}

function deduplicateAndSortItems(
  rawItems: ValidatedCheckoutOrderInput["items"]
): Array<{ productId: string; quantity: number }> {
  const merged = new Map<string, number>();
  for (const item of rawItems) {
    const current = merged.get(item.productId) ?? 0;
    merged.set(
      item.productId,
      Math.min(MAX_CART_LINE_QUANTITY, current + item.quantity)
    );
  }
  return Array.from(merged.entries())
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((a, b) => a.productId.localeCompare(b.productId));
}

function buildTelegramPayload(
  record: OrderRecordWithItems
): TelegramOrderNotificationPayload {
  return {
    orderNumber: record.orderNumber,
    customerName: record.customerName,
    customerPhone: record.customerPhone,
    customerEmail: record.customerEmail,
    fulfillmentMethod: record.fulfillmentMethod,
    deliveryAddress: record.deliveryAddress,
    customerNote: record.customerNote,
    subtotal: record.subtotal.toFixed(2),
    discountTotal: record.discountTotal.toFixed(2),
    deliveryFee:
      record.deliveryFee !== null ? record.deliveryFee.toFixed(2) : null,
    deliveryFeeConfirmed: record.deliveryFeeConfirmed,
    total: record.total.toFixed(2),
    currency: record.currency,
    status: record.status,
    paymentStatus: record.paymentStatus,
    paymentMethod: record.paymentMethod,
    createdAt: record.createdAt,
    items: record.items.map((item) => ({
      productName: item.productName,
      productSku: item.productSku,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toFixed(2),
      lineTotal: item.lineTotal.toFixed(2),
      isOnRequest: item.isOnRequest,
    })),
  };
}

function isUniqueViolationOnIdempotencyKey(error: unknown): boolean {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    const target = JSON.stringify(error.meta ?? {});
    return target.includes("idempotencyKey");
  }
  return false;
}

export async function placeGuestOrder(
  input: ValidatedCheckoutOrderInput
): Promise<PlaceOrderResult> {
  if (!isDatabaseConfigured()) {
    throw new CheckoutOrderError(
      "DATABASE_NOT_CONFIGURED",
      503,
      "Order placement requires a configured PostgreSQL database connection."
    );
  }

  const normalizedItems = deduplicateAndSortItems(input.items);
  if (normalizedItems.length === 0) {
    throw new CheckoutOrderError(
      "EMPTY_CART",
      400,
      "Your cart is empty. Add at least one item before placing an order."
    );
  }

  // Fast idempotency check before entering a write transaction
  const existingBeforeTx = await findOrderByIdempotencyKey(input.idempotencyKey);
  if (existingBeforeTx) {
    return {
      order: mapOrderRecordToPublicConfirmation(existingBeforeTx),
      purchasedItems: existingBeforeTx.items
        .filter((i): i is typeof i & { productId: string } => Boolean(i.productId))
        .map((i) => ({ productId: i.productId, quantity: i.quantity })),
      idempotentReplay: true,
      telegramNotification: {
        ok: existingBeforeTx.telegramNotificationStatus === "SENT",
        status:
          existingBeforeTx.telegramNotificationStatus === "SENT"
            ? "SENT"
            : existingBeforeTx.telegramNotificationStatus === "SKIPPED_UNCONFIGURED"
            ? "SKIPPED_UNCONFIGURED"
            : "FAILED",
      },
    };
  }

  const prisma = getPrismaClient();
  const normalizedPhone = normalizeCheckoutPhone(input.customerPhone);
  const cleanEmail = input.customerEmail.trim() || null;
  const cleanNote = input.customerNote.trim() || null;
  const isDelivery = input.fulfillmentMethod === "DELIVERY";
  const deliveryCity = isDelivery ? input.deliveryCity.trim() : null;
  const deliveryArea = isDelivery ? input.deliveryArea.trim() : null;
  const deliveryDirections = isDelivery
    ? input.deliveryDirections.trim() || null
    : null;
  const deliveryAddress = isDelivery
    ? formatDeliveryAddress({
        deliveryCity,
        deliveryArea,
        deliveryDirections,
      })
    : null;

  let createdRecord: OrderRecordWithItems;
  let wasIdempotentReplay = false;

  try {
    const txOutcome = await prisma.$transaction(
      async (tx) => {
        const existingInTx = await tx.order.findUnique({
          where: { idempotencyKey: input.idempotencyKey },
          select: ORDER_CONFIRMATION_SELECT,
        });
        if (existingInTx) {
          return { record: existingInTx, replay: true as const };
        }

        const productIds = normalizedItems.map((i) => i.productId);
        const productRows = await tx.product.findMany({
          where: { id: { in: productIds } },
          select: {
            id: true,
            sku: true,
            slug: true,
            name: true,
            shortName: true,
            price: true,
            originalPrice: true,
            currency: true,
            status: true,
            inventory: {
              select: {
                id: true,
                quantity: true,
                reservedQuantity: true,
                availableOnRequest: true,
              },
            },
            images: {
              where: { isPrimary: true },
              take: 1,
              select: { imageUrl: true },
              orderBy: { sortOrder: "asc" },
            },
          },
        });

        const productById = new Map(productRows.map((p) => [p.id, p]));

        interface PreparedOrderLine {
          productId: string;
          productName: string;
          productSku: string;
          productSlug: string;
          productImage: string;
          unitPriceString: string;
          originalUnitPriceString: string | null;
          quantity: number;
          lineTotalString: string;
          lineTotalSantim: number;
          lineSavingsSantim: number;
          isOnRequest: boolean;
          physicalQuantity: number;
          previousReserved: number;
          newReserved: number;
        }

        const preparedLines: PreparedOrderLine[] = [];

        // Process in deterministic sorted productId order to prevent row-lock deadlocks
        for (const reqItem of normalizedItems) {
          const product = productById.get(reqItem.productId);
          if (!product || product.status !== ProductStatus.PUBLISHED) {
            throw new CheckoutOrderError(
              "PRODUCT_UNAVAILABLE",
              409,
              product
                ? `${product.shortName} is no longer available for purchase.`
                : "One of the items in your cart is no longer available in the catalog.",
              { productId: reqItem.productId, availableQuantity: 0 }
            );
          }

          if (!product.inventory) {
            throw new CheckoutOrderError(
              "OUT_OF_STOCK",
              409,
              `${product.shortName} is currently out of stock.`,
              { productId: product.id, availableQuantity: 0 }
            );
          }

          // Conditional atomic stock reservation for physical on-hand inventory
          const reservedRows = await tx.$queryRaw<
            Array<{ quantity: number; reservedQuantity: number }>
          >`
            UPDATE "Inventory"
            SET "reservedQuantity" = "reservedQuantity" + ${reqItem.quantity},
                "updatedAt" = NOW()
            WHERE "productId" = ${product.id}
              AND ("quantity" - "reservedQuantity") >= ${reqItem.quantity}
            RETURNING "quantity", "reservedQuantity"
          `;

          let isOnRequest = false;
          let physicalQuantity = product.inventory.quantity;
          let previousReserved = product.inventory.reservedQuantity;
          let newReserved = product.inventory.reservedQuantity;

          if (reservedRows.length === 1) {
            physicalQuantity = reservedRows[0].quantity;
            newReserved = reservedRows[0].reservedQuantity;
            previousReserved = newReserved - reqItem.quantity;
          } else {
            // Lock inventory row to inspect authoritative availability inside transaction
            const lockedRows = await tx.$queryRaw<
              Array<{
                quantity: number;
                reservedQuantity: number;
                availableOnRequest: boolean;
              }>
            >`
              SELECT "quantity", "reservedQuantity", "availableOnRequest"
              FROM "Inventory"
              WHERE "productId" = ${product.id}
              FOR UPDATE
            `;

            const lockedInv = lockedRows[0];
            if (!lockedInv) {
              throw new CheckoutOrderError(
                "OUT_OF_STOCK",
                409,
                `${product.shortName} is currently out of stock.`,
                { productId: product.id, availableQuantity: 0 }
              );
            }

            const availableUnits = Math.max(
              0,
              lockedInv.quantity - lockedInv.reservedQuantity
            );

            if (availableUnits === 0 && lockedInv.availableOnRequest) {
              if (reqItem.quantity > MAX_REQUEST_ORDER_QUANTITY) {
                throw new CheckoutOrderError(
                  "INSUFFICIENT_STOCK",
                  409,
                  `${product.shortName} is limited to ${MAX_REQUEST_ORDER_QUANTITY} units per request.`,
                  {
                    productId: product.id,
                    availableQuantity: MAX_REQUEST_ORDER_QUANTITY,
                  }
                );
              }
              isOnRequest = true;
              physicalQuantity = lockedInv.quantity;
              previousReserved = lockedInv.reservedQuantity;
              newReserved = lockedInv.reservedQuantity;
            } else if (availableUnits > 0) {
              throw new CheckoutOrderError(
                "INSUFFICIENT_STOCK",
                409,
                `Only ${availableUnits} unit${
                  availableUnits === 1 ? "" : "s"
                } of ${product.shortName} currently available (you requested ${
                  reqItem.quantity
                }).`,
                {
                  productId: product.id,
                  availableQuantity: availableUnits,
                }
              );
            } else {
              throw new CheckoutOrderError(
                "OUT_OF_STOCK",
                409,
                `${product.shortName} is currently out of stock.`,
                { productId: product.id, availableQuantity: 0 }
              );
            }
          }

          const unitPriceStr = product.price.toFixed(2);
          const unitPriceSantim = toSantim(unitPriceStr);
          const lineTotalSantim = multiplyPriceSantim(
            unitPriceStr,
            reqItem.quantity
          );

          let originalUnitPriceString: string | null = null;
          let lineSavingsSantim = 0;

          if (product.originalPrice !== null) {
            const origStr = product.originalPrice.toFixed(2);
            if (toSantim(origStr) > unitPriceSantim) {
              originalUnitPriceString = origStr;
              lineSavingsSantim =
                multiplyPriceSantim(origStr, reqItem.quantity) - lineTotalSantim;
            }
          }

          preparedLines.push({
            productId: product.id,
            productName: product.name,
            productSku: product.sku,
            productSlug: product.slug,
            productImage:
              product.images[0]?.imageUrl ?? "/images/gadaa-logo.png",
            unitPriceString: santimToDecimalString(unitPriceSantim),
            originalUnitPriceString,
            quantity: reqItem.quantity,
            lineTotalString: santimToDecimalString(lineTotalSantim),
            lineTotalSantim,
            lineSavingsSantim,
            isOnRequest,
            physicalQuantity,
            previousReserved,
            newReserved,
          });
        }

        const subtotalSantim = sumSantim(
          preparedLines.map((l) => l.lineTotalSantim)
        );
        const discountTotalSantim = sumSantim(
          preparedLines.map((l) => l.lineSavingsSantim)
        );

        const subtotalStr = santimToDecimalString(subtotalSantim);
        const discountStr = santimToDecimalString(discountTotalSantim);
        const deliveryFeeStr = isDelivery ? null : "0.00";
        const deliveryFeeConfirmed = !isDelivery;
        const totalStr = subtotalStr;

        const seqRows = await tx.$queryRaw<Array<{ seq: bigint }>>`
          SELECT nextval('order_number_seq') AS seq
        `;
        const seqNum = Number(seqRows[0]?.seq ?? 1);
        const orderNumber = `GAD-${String(seqNum).padStart(6, "0")}`;
        const confirmationToken = crypto.randomBytes(24).toString("base64url");

        const inserted = await tx.order.create({
          data: {
            orderNumber,
            confirmationToken,
            idempotencyKey: input.idempotencyKey,
            customerName: input.customerName.trim(),
            customerPhone: normalizedPhone,
            customerEmail: cleanEmail,
            fulfillmentMethod: isDelivery
              ? FulfillmentMethod.DELIVERY
              : FulfillmentMethod.STORE_PICKUP,
            deliveryCity,
            deliveryArea,
            deliveryDirections,
            deliveryAddress,
            customerNote: cleanNote,
            subtotal: new Prisma.Decimal(subtotalStr),
            discountTotal: new Prisma.Decimal(discountStr),
            deliveryFee:
              deliveryFeeStr !== null ? new Prisma.Decimal(deliveryFeeStr) : null,
            deliveryFeeConfirmed,
            total: new Prisma.Decimal(totalStr),
            currency: "ETB",
            status: OrderStatus.PENDING_CONFIRMATION,
            paymentStatus: PaymentStatus.UNPAID,
            paymentMethod: PaymentMethod.PAY_LATER,
            lastTelegramStatusNotified: OrderStatus.PENDING_CONFIRMATION,
            items: {
              create: preparedLines.map((line) => ({
                productId: line.productId,
                productName: line.productName,
                productSku: line.productSku,
                productSlug: line.productSlug,
                productImage: line.productImage,
                unitPrice: new Prisma.Decimal(line.unitPriceString),
                originalUnitPrice:
                  line.originalUnitPriceString !== null
                    ? new Prisma.Decimal(line.originalUnitPriceString)
                    : null,
                quantity: line.quantity,
                lineTotal: new Prisma.Decimal(line.lineTotalString),
                isOnRequest: line.isOnRequest,
              })),
            },
            statusHistory: {
              create: {
                fromStatus: null,
                toStatus: OrderStatus.PENDING_CONFIRMATION,
                changedByName: "Guest Checkout",
                note: "Order placed via website checkout.",
              },
            },
          },
          select: ORDER_CONFIRMATION_SELECT,
        });

        const movementRows = preparedLines
          .filter((line) => !line.isOnRequest)
          .map((line) => ({
            productId: line.productId,
            orderId: inserted.id,
            actorName: "System (Checkout)",
            movementType: StockMovementType.ORDER_RESERVED,
            quantityChanged: 0,
            previousQuantity: line.physicalQuantity,
            newQuantity: line.physicalQuantity,
            previousReserved: line.previousReserved,
            newReserved: line.newReserved,
            reason: `Reserved ${line.quantity} unit${line.quantity === 1 ? "" : "s"} for order #${orderNumber}`,
          }));

        if (movementRows.length > 0) {
          await tx.stockMovement.createMany({ data: movementRows });
        }

        return { record: inserted, replay: false as const };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        maxWait: 5000,
        timeout: 15000,
      }
    );

    createdRecord = txOutcome.record;
    wasIdempotentReplay = txOutcome.replay;
  } catch (error) {
    // Handle concurrent duplicate submission race conditions cleanly
    if (isUniqueViolationOnIdempotencyKey(error)) {
      const winner = await findOrderByIdempotencyKey(input.idempotencyKey);
      if (winner) {
        return {
          order: mapOrderRecordToPublicConfirmation(winner),
          purchasedItems: winner.items
            .filter((i): i is typeof i & { productId: string } =>
              Boolean(i.productId)
            )
            .map((i) => ({ productId: i.productId, quantity: i.quantity })),
          idempotentReplay: true,
          telegramNotification: {
            ok: winner.telegramNotificationStatus === "SENT",
            status:
              winner.telegramNotificationStatus === "SENT"
                ? "SENT"
                : winner.telegramNotificationStatus === "SKIPPED_UNCONFIGURED"
                ? "SKIPPED_UNCONFIGURED"
                : "FAILED",
          },
        };
      }
    }

    if (error instanceof CheckoutOrderError) {
      // If a concurrent duplicate request won the last unit moments ago, still treat it as idempotent replay
      const winner = await findOrderByIdempotencyKey(input.idempotencyKey);
      if (winner) {
        return {
          order: mapOrderRecordToPublicConfirmation(winner),
          purchasedItems: winner.items
            .filter((i): i is typeof i & { productId: string } =>
              Boolean(i.productId)
            )
            .map((i) => ({ productId: i.productId, quantity: i.quantity })),
          idempotentReplay: true,
          telegramNotification: {
            ok: winner.telegramNotificationStatus === "SENT",
            status:
              winner.telegramNotificationStatus === "SENT"
                ? "SENT"
                : winner.telegramNotificationStatus === "SKIPPED_UNCONFIGURED"
                ? "SKIPPED_UNCONFIGURED"
                : "FAILED",
          },
        };
      }
    }

    throw error;
  }

  // Send Telegram notification ONLY after PostgreSQL transaction commits.
  // Telegram failure never undoes an already-created order.
  let telegramResult: TelegramSendResult;
  if (wasIdempotentReplay) {
    telegramResult = {
      ok: createdRecord.telegramNotificationStatus === "SENT",
      status:
        createdRecord.telegramNotificationStatus === "SENT"
          ? "SENT"
          : createdRecord.telegramNotificationStatus === "SKIPPED_UNCONFIGURED"
          ? "SKIPPED_UNCONFIGURED"
          : "FAILED",
    };
  } else {
    telegramResult = await sendOrderTelegramNotification(
      buildTelegramPayload(createdRecord)
    );

    try {
      await updateOrderTelegramStatus({
        orderId: createdRecord.id,
        status: telegramResult.status,
        error: telegramResult.error,
      });
    } catch (statusUpdateErr) {
      console.error(
        `[Order ${createdRecord.orderNumber}] Failed to persist Telegram status:`,
        statusUpdateErr
      );
    }

    if (!telegramResult.ok) {
      console.warn(
        `[Order ${createdRecord.orderNumber}] Telegram notification ${telegramResult.status}: ${telegramResult.error ?? "no details"}`
      );
    }
  }

  return {
    order: mapOrderRecordToPublicConfirmation(createdRecord),
    purchasedItems: normalizedItems,
    idempotentReplay: wasIdempotentReplay,
    telegramNotification: telegramResult,
  };
}

/**
 * Safely retries Telegram notification for an existing order whose initial
 * notification failed or was skipped before Telegram credentials were configured.
 * Never creates a duplicate order or re-reserves inventory.
 */
export async function retryOrderTelegramNotification(
  orderNumber: string
): Promise<{
  found: boolean;
  alreadySent: boolean;
  result?: TelegramSendResult;
}> {
  if (!isDatabaseConfigured()) {
    throw new Error("Database is not configured.");
  }

  const order = await findOrderForTelegramRetry(orderNumber);
  if (!order) {
    return { found: false, alreadySent: false };
  }

  if (order.telegramNotificationStatus === "SENT") {
    return {
      found: true,
      alreadySent: true,
      result: { ok: true, status: "SENT" },
    };
  }

  const result = await sendOrderTelegramNotification(buildTelegramPayload(order));

  await updateOrderTelegramStatus({
    orderId: order.id,
    status: result.status,
    error: result.error,
    incrementRetry: true,
  });

  return {
    found: true,
    alreadySent: false,
    result,
  };
}
