import { z } from "zod";
import { MAX_CART_LINE_QUANTITY } from "@/lib/types/catalog";

const PRODUCT_ID_SCHEMA = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9_-]+$/);

export const STORE_RESOLVE_SCHEMA = z.object({
  cart: z
    .array(
      z.object({
        productId: PRODUCT_ID_SCHEMA,
        quantity: z.coerce
          .number()
          .int()
          .min(1)
          .max(MAX_CART_LINE_QUANTITY),
      })
    )
    .max(50)
    .default([]),
  wishlistIds: z.array(PRODUCT_ID_SCHEMA).max(100).default([]),
});

export type ValidatedStoreResolveInput = z.infer<typeof STORE_RESOLVE_SCHEMA>;
