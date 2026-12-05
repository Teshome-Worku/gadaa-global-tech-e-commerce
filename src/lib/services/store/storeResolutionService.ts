import "server-only";
import { ALL_PRODUCTS } from "@/data/products";
import { isDatabaseConfigured } from "@/lib/db/prisma";
import { findProductsByIds } from "@/lib/db/repositories/productRepository";
import {
  fromSantim,
  multiplyPriceSantim,
  sumSantim,
  toSantim,
} from "@/lib/money";
import {
  getMaxOrderQuantity,
  MAX_CART_LINE_QUANTITY,
  type CatalogProduct,
  type ResolvedCartLine,
  type ResolvedStoreResponse,
  type ResolvedWishlistItem,
} from "@/lib/types/catalog";
import type { ValidatedStoreResolveInput } from "@/lib/validation/storeResolve";

function deduplicateCart(
  rawCart: ValidatedStoreResolveInput["cart"]
): Array<{ productId: string; quantity: number }> {
  const map = new Map<string, number>();
  for (const item of rawCart) {
    const current = map.get(item.productId) ?? 0;
    const merged = Math.min(MAX_CART_LINE_QUANTITY, current + item.quantity);
    map.set(item.productId, merged);
  }
  return Array.from(map.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

function deduplicateIds(ids: string[]): string[] {
  return Array.from(new Set(ids));
}

export async function resolveGuestStoreState(
  input: ValidatedStoreResolveInput
): Promise<ResolvedStoreResponse> {
  const dedupedCart = deduplicateCart(input.cart);
  const dedupedWishlist = deduplicateIds(input.wishlistIds);
  const dataSource: "postgresql" | "static-fallback" = isDatabaseConfigured()
    ? "postgresql"
    : "static-fallback";

  if (dedupedCart.length === 0 && dedupedWishlist.length === 0) {
    return {
      cartLines: [],
      wishlistItems: [],
      summary: {
        totalUnits: 0,
        checkoutUnits: 0,
        validItemCount: 0,
        unavailableItemCount: 0,
        subtotalEtb: 0,
        savingsEtb: 0,
        hasAdjustments: false,
        canProceedToCheckout: false,
      },
      notices: [],
      dataSource,
    };
  }

  const allIds = deduplicateIds([
    ...dedupedCart.map((item) => item.productId),
    ...dedupedWishlist,
  ]);

  let productMap: Map<string, { product: CatalogProduct; isPublished: boolean }>;

  if (dataSource === "postgresql") {
    productMap = await findProductsByIds(allIds);
  } else {
    productMap = new Map();
    for (const id of allIds) {
      const found = ALL_PRODUCTS.find((p) => p.id === id);
      if (found) {
        productMap.set(id, {
          product: {
            ...found,
            stockQuantity: found.availability === "In Stock" ? 10 : 0,
          },
          isPublished: true,
        });
      }
    }
  }

  const notices: string[] = [];
  const lineSubtotalsSantim: number[] = [];
  const lineSavingsSantim: number[] = [];
  let hasAdjustments = false;

  const cartLines: ResolvedCartLine[] = dedupedCart.map((entry) => {
    const record = productMap.get(entry.productId);

    if (!record || !record.isPublished) {
      hasAdjustments = true;
      notices.push(
        "An item previously saved in your cart is no longer available in the catalog."
      );
      return {
        productId: entry.productId,
        requestedQuantity: entry.quantity,
        quantity: 0,
        maxOrderQuantity: 0,
        isAvailableForCheckout: false,
        isRemoved: true,
        adjustmentReason: "Removed from catalog or no longer published.",
        lineSubtotal: 0,
        lineSavings: 0,
        product: null,
      };
    }

    const { product } = record;
    const maxOrderQuantity = getMaxOrderQuantity(product);

    if (maxOrderQuantity <= 0) {
      hasAdjustments = true;
      const reason = `${product.shortName} is currently out of stock.`;
      notices.push(reason);
      return {
        productId: entry.productId,
        requestedQuantity: entry.quantity,
        quantity: 0,
        maxOrderQuantity: 0,
        isAvailableForCheckout: false,
        isRemoved: false,
        adjustmentReason: reason,
        lineSubtotal: 0,
        lineSavings: 0,
        product,
      };
    }

    let quantity = entry.quantity;
    let adjustmentReason: string | undefined;

    if (entry.quantity > maxOrderQuantity) {
      hasAdjustments = true;
      quantity = maxOrderQuantity;
      adjustmentReason =
        product.availability === "Available on Request"
          ? `${product.shortName} is limited to ${maxOrderQuantity} units per request.`
          : `Only ${maxOrderQuantity} unit${maxOrderQuantity === 1 ? "" : "s"} of ${product.shortName} available; quantity adjusted from ${entry.quantity}.`;
      notices.push(adjustmentReason);
    }

    const lineSubtotalSantim = multiplyPriceSantim(product.price, quantity);
    let savingsSantim = 0;
    if (
      typeof product.originalPrice === "number" &&
      toSantim(product.originalPrice) > toSantim(product.price)
    ) {
      savingsSantim =
        multiplyPriceSantim(product.originalPrice, quantity) -
        lineSubtotalSantim;
    }

    lineSubtotalsSantim.push(lineSubtotalSantim);
    lineSavingsSantim.push(savingsSantim);

    return {
      productId: entry.productId,
      requestedQuantity: entry.quantity,
      quantity,
      maxOrderQuantity,
      isAvailableForCheckout: true,
      isRemoved: false,
      adjustmentReason,
      lineSubtotal: fromSantim(lineSubtotalSantim),
      lineSavings: fromSantim(savingsSantim),
      product,
    };
  });

  const wishlistItems: ResolvedWishlistItem[] = dedupedWishlist.map(
    (productId) => {
      const record = productMap.get(productId);
      if (!record || !record.isPublished) {
        return {
          productId,
          isRemoved: true,
          isAvailableForCart: false,
          maxOrderQuantity: 0,
          product: null,
        };
      }
      const { product } = record;
      const maxOrderQuantity = getMaxOrderQuantity(product);
      return {
        productId,
        isRemoved: false,
        isAvailableForCart: maxOrderQuantity > 0,
        maxOrderQuantity,
        product,
      };
    }
  );

  const validLines = cartLines.filter((l) => l.isAvailableForCheckout);
  const unavailableLines = cartLines.filter((l) => !l.isAvailableForCheckout);
  const checkoutUnits = validLines.reduce((sum, l) => sum + l.quantity, 0);

  return {
    cartLines,
    wishlistItems,
    summary: {
      totalUnits: checkoutUnits,
      checkoutUnits,
      validItemCount: validLines.length,
      unavailableItemCount: unavailableLines.length,
      subtotalEtb: fromSantim(sumSantim(lineSubtotalsSantim)),
      savingsEtb: fromSantim(sumSantim(lineSavingsSantim)),
      hasAdjustments,
      canProceedToCheckout: validLines.length > 0,
    },
    notices: Array.from(new Set(notices)),
    dataSource,
  };
}
