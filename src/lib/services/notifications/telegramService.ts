import "server-only";
import { formatEtbExact } from "@/lib/money";
import { STORE_INFO } from "@/lib/types/catalog";

export interface TelegramOrderItemPayload {
  productName: string;
  productSku: string | null;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
  isOnRequest: boolean;
}

export interface TelegramOrderNotificationPayload {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  fulfillmentMethod: "STORE_PICKUP" | "DELIVERY";
  deliveryAddress: string | null;
  customerNote: string | null;
  subtotal: string;
  discountTotal: string;
  deliveryFee: string | null;
  deliveryFeeConfirmed: boolean;
  total: string;
  currency: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: Date;
  items: TelegramOrderItemPayload[];
}

export interface TelegramSendResult {
  ok: boolean;
  status: "SENT" | "FAILED" | "SKIPPED_UNCONFIGURED";
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function isTelegramConfigured(): boolean {
  return Boolean(
    process.env.TELEGRAM_BOT_TOKEN?.trim() &&
      process.env.TELEGRAM_CHAT_ID?.trim()
  );
}

export function formatTelegramOrderMessage(
  order: TelegramOrderNotificationPayload
): string {
  const lines: string[] = [
    "<b>NEW ORDER — GADAA GLOBAL TECHNOLOGIES</b>",
    `<b>Order:</b> #${escapeHtml(order.orderNumber)}`,
    "",
    "<b>Customer:</b>",
    `Name: ${escapeHtml(order.customerName)}`,
    `Phone: ${escapeHtml(order.customerPhone)}`,
  ];

  if (order.customerEmail) {
    lines.push(`Email: ${escapeHtml(order.customerEmail)}`);
  }

  lines.push("", "<b>Items:</b>");
  for (const item of order.items) {
    const skuPart = item.productSku ? ` (${escapeHtml(item.productSku)})` : "";
    const reqPart = item.isOnRequest ? " [On Request]" : "";
    lines.push(
      `• <b>${escapeHtml(item.productName)}</b>${skuPart}${reqPart}`,
      `  Quantity: ${item.quantity}`,
      `  Unit Price: ${formatEtbExact(item.unitPrice)}`,
      `  Subtotal: ${formatEtbExact(item.lineTotal)}`
    );
  }

  lines.push("", `<b>Subtotal:</b> ${formatEtbExact(order.subtotal)}`);

  if (Number(order.discountTotal) > 0) {
    lines.push(`<b>Catalog Savings:</b> -${formatEtbExact(order.discountTotal)}`);
  }

  if (order.fulfillmentMethod === "STORE_PICKUP") {
    lines.push("<b>Delivery:</b> Store pickup (Free)");
    lines.push(`<b>Total:</b> ${formatEtbExact(order.total)}`);
    lines.push(
      `<b>Fulfillment:</b> Store Pickup — ${escapeHtml(STORE_INFO.shortAddress)}`
    );
  } else {
    const deliveryText =
      order.deliveryFeeConfirmed && order.deliveryFee !== null
        ? formatEtbExact(order.deliveryFee)
        : "Awaiting quote";
    lines.push(`<b>Delivery:</b> ${deliveryText}`);
    lines.push(
      `<b>Total:</b> ${formatEtbExact(order.total)}${
        order.deliveryFeeConfirmed ? "" : " (delivery fee quoted separately)"
      }`
    );
    lines.push("<b>Fulfillment:</b> Delivery");
    if (order.deliveryAddress) {
      lines.push(`<b>Delivery Address:</b> ${escapeHtml(order.deliveryAddress)}`);
    }
  }

  lines.push(
    `<b>Payment:</b> ${
      order.paymentMethod === "PAY_LATER"
        ? "Pay Later (Unpaid)"
        : escapeHtml(order.paymentMethod)
    }`,
    `<b>Order Status:</b> ${
      order.status === "PENDING_CONFIRMATION"
        ? "Pending Confirmation"
        : escapeHtml(order.status)
    }`
  );

  if (order.customerNote) {
    lines.push(`<b>Customer Note:</b> ${escapeHtml(order.customerNote)}`);
  }

  return lines.join("\n");
}

export async function sendOrderTelegramNotification(
  order: TelegramOrderNotificationPayload
): Promise<TelegramSendResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return {
      ok: false,
      status: "SKIPPED_UNCONFIGURED",
      error: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured.",
    };
  }

  const text = formatTelegramOrderMessage(order);
  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

  let lastError = "Unknown Telegram transport error.";
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        const snippet = errBody.slice(0, 240);
        const error = `Telegram API HTTP ${response.status}${snippet ? `: ${snippet}` : ""}`;
        // Retry server errors and rate limits; client errors need configuration fixes.
        if ((response.status < 500 && response.status !== 429) || attempt === 3) {
          return { ok: false, status: "FAILED", error };
        }
        lastError = error;
      } else {
        const json = (await response.json().catch(() => null)) as {
          ok?: boolean;
          description?: string;
        } | null;

        if (json?.ok) return { ok: true, status: "SENT" };
        return {
          ok: false,
          status: "FAILED",
          error: json?.description ?? "Telegram API returned ok=false.",
        };
      }
    } catch (error) {
      const cause = error instanceof Error && "cause" in error ? error.cause : undefined;
      const causeMessage = cause instanceof Error ? ` (${cause.message})` : "";
      lastError = `${error instanceof Error ? error.message : "Unknown Telegram transport error."}${causeMessage}`;
    }

    if (attempt < 3) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 500));
    }
  }

  return { ok: false, status: "FAILED", error: lastError.slice(0, 300) };
}

export interface TelegramOrderStatusUpdatePayload {
  orderNumber: string;
  fromStatus: string;
  toStatus: string;
  customerName: string;
  customerPhone: string;
  fulfillmentMethod: "STORE_PICKUP" | "DELIVERY";
  total: string;
  updatedByName: string;
  note?: string | null;
}

export async function sendOrderStatusUpdateTelegramNotification(
  payload: TelegramOrderStatusUpdatePayload
): Promise<TelegramSendResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return {
      ok: false,
      status: "SKIPPED_UNCONFIGURED",
      error: "TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured.",
    };
  }

  const lines = [
    "<b>ORDER STATUS UPDATED — GADAA GLOBAL TECHNOLOGIES</b>",
    `<b>Order:</b> #${escapeHtml(payload.orderNumber)}`,
    `<b>Status:</b> ${escapeHtml(payload.fromStatus)} → <b>${escapeHtml(payload.toStatus)}</b>`,
    `<b>Updated By:</b> ${escapeHtml(payload.updatedByName)}`,
    `<b>Customer:</b> ${escapeHtml(payload.customerName)} (${escapeHtml(payload.customerPhone)})`,
    `<b>Fulfillment:</b> ${
      payload.fulfillmentMethod === "STORE_PICKUP" ? "Store Pickup" : "Delivery"
    }`,
    `<b>Total:</b> ${formatEtbExact(payload.total)}`,
  ];

  if (payload.note) {
    lines.push(`<b>Note:</b> ${escapeHtml(payload.note)}`);
  }

  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      return {
        ok: false,
        status: "FAILED",
        error: `Telegram API HTTP ${response.status}: ${errBody.slice(0, 200)}`,
      };
    }

    const json = (await response.json().catch(() => null)) as {
      ok?: boolean;
      description?: string;
    } | null;

    if (!json?.ok) {
      return {
        ok: false,
        status: "FAILED",
        error: json?.description ?? "Telegram API returned ok=false.",
      };
    }

    return { ok: true, status: "SENT" };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown Telegram transport error.";
    return {
      ok: false,
      status: "FAILED",
      error: message.slice(0, 300),
    };
  }
}
