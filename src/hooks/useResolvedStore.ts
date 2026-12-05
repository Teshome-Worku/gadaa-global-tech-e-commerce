"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { fromSantim, multiplyPriceSantim, sumSantim, toSantim } from "@/lib/money";
import type {
  ResolvedCartLine,
  ResolvedStoreResponse,
} from "@/lib/types/catalog";

const EMPTY_RESPONSE: ResolvedStoreResponse = {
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
  dataSource: "postgresql",
};

interface UseResolvedStoreOptions {
  includeCart?: boolean;
  includeWishlist?: boolean;
}

export function useResolvedStore(options?: UseResolvedStoreOptions) {
  const includeCart = options?.includeCart ?? true;
  const includeWishlist = options?.includeWishlist ?? true;

  const {
    hydrated,
    cart,
    wishlistIds,
    syncResolvedCartQuantities,
  } = useStore();

  const [resolved, setResolved] = useState<ResolvedStoreResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stickyNotices, setStickyNotices] = useState<string[]>([]);
  const [refreshNonce, setRefreshNonce] = useState(0);

  const lastFetchAtRef = useRef<number>(0);
  const hasResolvedOnceRef = useRef<boolean>(false);

  const payload = useMemo(
    () => ({
      cart: includeCart ? cart : [],
      wishlistIds: includeWishlist ? wishlistIds : [],
    }),
    [includeCart, includeWishlist, cart, wishlistIds]
  );

  const payloadKey = useMemo(() => JSON.stringify(payload), [payload]);

  const refresh = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  const dismissNotices = useCallback(() => {
    setStickyNotices([]);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    if (payload.cart.length === 0 && payload.wishlistIds.length === 0) {
      setResolved(EMPTY_RESPONSE);
      setLoading(false);
      setError(null);
      hasResolvedOnceRef.current = true;
      return;
    }

    const controller = new AbortController();
    const delayMs = hasResolvedOnceRef.current ? 140 : 0;

    const timer = window.setTimeout(async () => {
      if (!hasResolvedOnceRef.current) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      setError(null);

      try {
        const res = await fetch("/api/store/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payloadKey,
          signal: controller.signal,
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Failed to verify catalog items (${res.status}).`);
        }

        const data = (await res.json()) as ResolvedStoreResponse;
        lastFetchAtRef.current = Date.now();
        hasResolvedOnceRef.current = true;
        setResolved(data);

        // Sync stock-clamped cart quantities back into StoreContext + localStorage
        const clampedUpdates = data.cartLines
          .filter(
            (line) =>
              line.isAvailableForCheckout &&
              line.quantity > 0 &&
              line.quantity !== line.requestedQuantity
          )
          .map((line) => ({
            productId: line.productId,
            quantity: line.quantity,
          }));

        if (clampedUpdates.length > 0) {
          syncResolvedCartQuantities(clampedUpdates);
        }

        if (data.notices.length > 0) {
          setStickyNotices((prev) =>
            Array.from(new Set([...prev, ...data.notices]))
          );
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to verify current product prices and stock."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [hydrated, payloadKey, payload.cart.length, payload.wishlistIds.length, refreshNonce, syncResolvedCartQuantities]);

  // Refresh live DB stock/prices when returning to the browser tab (>15s stale)
  useEffect(() => {
    if (!hydrated) return;
    function onFocusOrVisible() {
      if (document.visibilityState === "hidden") return;
      if (payload.cart.length === 0 && payload.wishlistIds.length === 0) return;
      if (Date.now() - lastFetchAtRef.current > 15_000) {
        setRefreshNonce((n) => n + 1);
      }
    }
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [hydrated, payload.cart.length, payload.wishlistIds.length]);

  // Optimistically project local cart quantity changes onto already-resolved products
  // using exact integer santim math so UI totals respond instantaneously before server confirmation
  const projectedData = useMemo<ResolvedStoreResponse | null>(() => {
    if (!resolved) return null;

    const cartQtyMap = new Map(
      payload.cart.map((item) => [item.productId, item.quantity])
    );
    const wishlistSet = new Set(payload.wishlistIds);

    const lineSubtotalsSantim: number[] = [];
    const lineSavingsSantim: number[] = [];

    const nextCartLines: ResolvedCartLine[] = resolved.cartLines
      .filter((line) => cartQtyMap.has(line.productId))
      .map((line) => {
        if (!line.isAvailableForCheckout || !line.product) {
          return line;
        }
        const liveQty = cartQtyMap.get(line.productId) ?? line.quantity;
        const clampedQty = Math.min(line.maxOrderQuantity, Math.max(1, liveQty));
        const subSantim = multiplyPriceSantim(line.product.price, clampedQty);
        let savSantim = 0;
        if (
          typeof line.product.originalPrice === "number" &&
          toSantim(line.product.originalPrice) > toSantim(line.product.price)
        ) {
          savSantim =
            multiplyPriceSantim(line.product.originalPrice, clampedQty) -
            subSantim;
        }
        lineSubtotalsSantim.push(subSantim);
        lineSavingsSantim.push(savSantim);

        return {
          ...line,
          quantity: clampedQty,
          lineSubtotal: fromSantim(subSantim),
          lineSavings: fromSantim(savSantim),
        };
      });

    const validLines = nextCartLines.filter((l) => l.isAvailableForCheckout);
    const unavailableLines = nextCartLines.filter(
      (l) => !l.isAvailableForCheckout
    );

    return {
      ...resolved,
      cartLines: nextCartLines,
      wishlistItems: resolved.wishlistItems.filter((item) =>
        wishlistSet.has(item.productId)
      ),
      summary: {
        totalUnits: validLines.reduce((sum, l) => sum + l.quantity, 0),
        checkoutUnits: validLines.reduce((sum, l) => sum + l.quantity, 0),
        validItemCount: validLines.length,
        unavailableItemCount: unavailableLines.length,
        subtotalEtb: fromSantim(sumSantim(lineSubtotalsSantim)),
        savingsEtb: fromSantim(sumSantim(lineSavingsSantim)),
        hasAdjustments:
          resolved.summary.hasAdjustments || stickyNotices.length > 0,
        canProceedToCheckout: validLines.length > 0,
      },
    };
  }, [resolved, payload.cart, payload.wishlistIds, stickyNotices.length]);

  return {
    hydrated,
    loading: !hydrated || loading,
    refreshing,
    error,
    data: projectedData,
    notices: stickyNotices,
    dismissNotices,
    refresh,
  };
}
