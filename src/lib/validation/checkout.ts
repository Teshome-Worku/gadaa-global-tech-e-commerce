import { z } from "zod";
import { MAX_CART_LINE_QUANTITY } from "@/lib/types/catalog";

const PRODUCT_ID_SCHEMA = z
  .string()
  .trim()
  .min(1, "Invalid product identifier.")
  .max(64)
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid product identifier.");

export const FULFILLMENT_METHODS = ["STORE_PICKUP", "DELIVERY"] as const;
export type FulfillmentMethodInput = (typeof FULFILLMENT_METHODS)[number];

export const PAYMENT_METHODS = ["PAY_LATER"] as const;
export type PaymentMethodInput = (typeof PAYMENT_METHODS)[number];

const ETH_LOCAL_MOBILE_REGEX = /^0[79]\d{8}$/;
const ETH_LOCAL_ADDIS_LANDLINE_REGEX = /^011\d{7}$/;
const ETH_INTL_PLUS_REGEX = /^\+251(?:[79]\d{8}|11\d{7})$/;
const ETH_INTL_NO_PLUS_REGEX = /^251(?:[79]\d{8}|11\d{7})$/;
const GENERIC_E164_REGEX = /^\+[1-9]\d{7,14}$/;
const GENERIC_00_INTL_REGEX = /^00[1-9]\d{7,14}$/;

export function compactPhone(raw: string): string {
  return raw.trim().replace(/[\s().-]+/g, "");
}

export function isValidCheckoutPhone(raw: string): boolean {
  const compact = compactPhone(raw);
  if (!compact) return false;

  if (compact.startsWith("+251") || compact.startsWith("251")) {
    return (
      ETH_INTL_PLUS_REGEX.test(compact) ||
      ETH_INTL_NO_PLUS_REGEX.test(compact)
    );
  }

  if (compact.startsWith("0")) {
    if (
      ETH_LOCAL_MOBILE_REGEX.test(compact) ||
      ETH_LOCAL_ADDIS_LANDLINE_REGEX.test(compact)
    ) {
      return true;
    }
    if (compact.startsWith("00251")) {
      return ETH_INTL_NO_PLUS_REGEX.test(compact.slice(2));
    }
    return GENERIC_00_INTL_REGEX.test(compact);
  }

  return GENERIC_E164_REGEX.test(compact);
}

export function normalizeCheckoutPhone(raw: string): string {
  const compact = compactPhone(raw);
  if (ETH_INTL_NO_PLUS_REGEX.test(compact)) {
    return `+${compact}`;
  }
  if (compact.startsWith("00") && GENERIC_00_INTL_REGEX.test(compact)) {
    return `+${compact.slice(2)}`;
  }
  return compact;
}

export function formatDeliveryAddress(input: {
  deliveryCity?: string | null;
  deliveryArea?: string | null;
  deliveryDirections?: string | null;
}): string | null {
  const parts = [
    input.deliveryArea?.trim(),
    input.deliveryCity?.trim(),
    input.deliveryDirections?.trim(),
  ].filter((part): part is string => Boolean(part && part.length > 0));

  return parts.length > 0 ? parts.join(", ") : null;
}

export const CHECKOUT_ITEM_SCHEMA = z.object({
  productId: PRODUCT_ID_SCHEMA,
  quantity: z.coerce
    .number()
    .int("Quantity must be a whole number.")
    .min(1, "Quantity must be at least 1.")
    .max(
      MAX_CART_LINE_QUANTITY,
      `Quantity cannot exceed ${MAX_CART_LINE_QUANTITY} per line.`
    ),
});

export const CHECKOUT_ORDER_SCHEMA = z
  .object({
    idempotencyKey: z
      .string()
      .trim()
      .min(16, "Missing checkout submission token.")
      .max(128, "Invalid checkout submission token.")
      .regex(/^[a-zA-Z0-9_-]+$/, "Invalid checkout submission token."),
    customerName: z
      .string()
      .trim()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(120, "Full name must be 120 characters or fewer."),
    customerPhone: z
      .string()
      .trim()
      .min(9, "Please enter a valid phone number.")
      .max(32, "Phone number is too long.")
      .refine(
        isValidCheckoutPhone,
        "Enter a valid Ethiopian phone number (e.g. 09XX XXX XXX or +251 9XX XXX XXX) or international number with country code."
      ),
    customerEmail: z
      .string()
      .trim()
      .max(160, "Email address must be 160 characters or fewer.")
      .refine(
        (val) => val.length === 0 || z.string().email().safeParse(val).success,
        "Please enter a valid email address or leave it blank."
      )
      .optional()
      .default(""),
    customerNote: z
      .string()
      .trim()
      .max(600, "Order notes must be 600 characters or fewer.")
      .optional()
      .default(""),
    fulfillmentMethod: z.enum(FULFILLMENT_METHODS, {
      error: "Please select Store Pickup or Delivery.",
    }),
    deliveryCity: z
      .string()
      .trim()
      .max(80, "City must be 80 characters or fewer.")
      .optional()
      .default(""),
    deliveryArea: z
      .string()
      .trim()
      .max(120, "Area or sub-city must be 120 characters or fewer.")
      .optional()
      .default(""),
    deliveryDirections: z
      .string()
      .trim()
      .max(300, "Additional directions must be 300 characters or fewer.")
      .optional()
      .default(""),
    paymentMethod: z.enum(PAYMENT_METHODS).default("PAY_LATER"),
    items: z
      .array(CHECKOUT_ITEM_SCHEMA)
      .min(1, "Your cart is empty. Add at least one item before placing an order.")
      .max(50, "Too many distinct line items in a single order."),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillmentMethod === "DELIVERY") {
      if (!data.deliveryCity || data.deliveryCity.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["deliveryCity"],
          message: "Please enter the delivery city (e.g. Addis Ababa).",
        });
      }
      if (!data.deliveryArea || data.deliveryArea.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["deliveryArea"],
          message:
            "Please enter your delivery area, sub-city, or neighborhood (e.g. Bole, Kazanchis, CMC).",
        });
      }
    }
  });

export type ValidatedCheckoutOrderInput = z.infer<typeof CHECKOUT_ORDER_SCHEMA>;
