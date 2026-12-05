"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MAX_CART_LINE_QUANTITY,
  type CartItemInput,
  type ProductAvailability,
} from "@/lib/types/catalog";

export type ToastType = "success" | "warning" | "info";

export interface AddToCartOptions {
  maxQuantity?: number;
  availability?: ProductAvailability;
  silent?: boolean;
}

export interface AddToCartResult {
  ok: boolean;
  added: number;
  newQuantity: number;
  capped: boolean;
  reason?: string;
}

interface StoreContextValue {
  hydrated: boolean;
  cart: CartItemInput[];
  wishlistIds: string[];
  cartCount: number;
  wishlistCount: number;
  toastMessage: string | null;
  toastType: ToastType;
  getCartItemQuantity: (productId: string) => number;
  addToCart: (
    productId: string,
    productName: string,
    quantity?: number,
    options?: AddToCartOptions
  ) => AddToCartResult;
  updateCartQuantity: (
    productId: string,
    quantity: number,
    options?: { productName?: string; maxQuantity?: number }
  ) => void;
  removeFromCart: (productId: string, productName?: string) => void;
  clearCart: (silent?: boolean) => void;
  consumeOrderedCartItems: (
    orderedItems: Array<{ productId: string; quantity: number }>
  ) => void;
  syncResolvedCartQuantities: (
    updates: Array<{ productId: string; quantity: number }>
  ) => void;
  toggleWishlist: (productId: string, productName: string) => void;
  removeFromWishlist: (productId: string, productName?: string) => void;
  clearWishlist: () => void;
  isWishlisted: (productId: string) => boolean;
  showToast: (message: string, type?: ToastType) => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const CART_STORAGE_KEY = "gadaa_ggt_cart_v1";
export const WISHLIST_STORAGE_KEY = "gadaa_ggt_wishlist_v1";

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

function sanitizeCartItems(raw: unknown): CartItemInput[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, number>();

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const candidate = entry as { productId?: unknown; quantity?: unknown };
    if (
      typeof candidate.productId !== "string" ||
      !SAFE_ID_REGEX.test(candidate.productId)
    ) {
      continue;
    }
    const qtyNum = Number(candidate.quantity);
    if (!Number.isFinite(qtyNum) || qtyNum < 1) continue;
    const safeQty = Math.min(MAX_CART_LINE_QUANTITY, Math.floor(qtyNum));
    const current = merged.get(candidate.productId) ?? 0;
    merged.set(
      candidate.productId,
      Math.min(MAX_CART_LINE_QUANTITY, current + safeQty)
    );
    if (merged.size >= 50) break;
  }

  return Array.from(merged.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

function sanitizeWishlistIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const set = new Set<string>();
  for (const item of raw) {
    if (typeof item === "string" && SAFE_ID_REGEX.test(item)) {
      set.add(item);
      if (set.size >= 100) break;
    }
  }
  return Array.from(set);
}

function readStorageJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeStorageJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write errors in restricted browsing contexts
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [cart, setCart] = useState<CartItemInput[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toastState, setToastState] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);

  const cartRef = useRef<CartItemInput[]>([]);
  const wishlistRef = useRef<string[]>([]);

  const commitCart = useCallback((next: CartItemInput[]) => {
    cartRef.current = next;
    setCart(next);
    writeStorageJson(CART_STORAGE_KEY, next);
  }, []);

  const commitWishlist = useCallback((next: string[]) => {
    wishlistRef.current = next;
    setWishlistIds(next);
    writeStorageJson(WISHLIST_STORAGE_KEY, next);
  }, []);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    setToastState({ message, type });
  }, []);

  const dismissToast = useCallback(() => setToastState(null), []);

  useEffect(() => {
    const loadedCart = sanitizeCartItems(readStorageJson(CART_STORAGE_KEY));
    const loadedWishlist = sanitizeWishlistIds(
      readStorageJson(WISHLIST_STORAGE_KEY)
    );

    cartRef.current = loadedCart;
    wishlistRef.current = loadedWishlist;
    setCart(loadedCart);
    setWishlistIds(loadedWishlist);
    setHydrated(true);

    // Keep storage clean if malformed values were filtered out
    if (window.localStorage.getItem(CART_STORAGE_KEY)) {
      writeStorageJson(CART_STORAGE_KEY, loadedCart);
    }
    if (window.localStorage.getItem(WISHLIST_STORAGE_KEY)) {
      writeStorageJson(WISHLIST_STORAGE_KEY, loadedWishlist);
    }

    function handleStorage(event: StorageEvent) {
      if (event.key === CART_STORAGE_KEY) {
        const synced = sanitizeCartItems(readStorageJson(CART_STORAGE_KEY));
        cartRef.current = synced;
        setCart(synced);
      } else if (event.key === WISHLIST_STORAGE_KEY) {
        const syncedW = sanitizeWishlistIds(
          readStorageJson(WISHLIST_STORAGE_KEY)
        );
        wishlistRef.current = syncedW;
        setWishlistIds(syncedW);
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!toastState) return;
    const timer = window.setTimeout(() => setToastState(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastState]);

  const getCartItemQuantity = useCallback(
    (productId: string) =>
      cart.find((item) => item.productId === productId)?.quantity ?? 0,
    [cart]
  );

  const addToCart = useCallback(
    (
      productId: string,
      productName: string,
      quantity = 1,
      options?: AddToCartOptions
    ): AddToCartResult => {
      if (!SAFE_ID_REGEX.test(productId)) {
        return {
          ok: false,
          added: 0,
          newQuantity: 0,
          capped: false,
          reason: "Invalid product identifier.",
        };
      }

      if (
        options?.availability === "Out of Stock" ||
        options?.maxQuantity === 0
      ) {
        if (!options?.silent) {
          showToast(`${productName} is currently out of stock.`, "warning");
        }
        return {
          ok: false,
          added: 0,
          newQuantity: 0,
          capped: false,
          reason: "Product is out of stock.",
        };
      }

      const safeQty = Math.max(1, Math.min(MAX_CART_LINE_QUANTITY, Math.floor(quantity)));
      const maxAllowed =
        typeof options?.maxQuantity === "number" && options.maxQuantity > 0
          ? Math.min(MAX_CART_LINE_QUANTITY, Math.floor(options.maxQuantity))
          : MAX_CART_LINE_QUANTITY;

      const prev = cartRef.current;
      const existing = prev.find((item) => item.productId === productId);
      const currentQty = existing?.quantity ?? 0;

      if (currentQty >= maxAllowed) {
        if (!options?.silent) {
          showToast(
            `Maximum available quantity (${maxAllowed}) for ${productName} is already in your cart.`,
            "warning"
          );
        }
        return {
          ok: false,
          added: 0,
          newQuantity: currentQty,
          capped: true,
          reason: "Maximum available stock already in cart.",
        };
      }

      const desiredTotal = currentQty + safeQty;
      const nextQty = Math.min(maxAllowed, desiredTotal);
      const added = nextQty - currentQty;
      const capped = desiredTotal > maxAllowed;

      const nextCart = existing
        ? prev.map((item) =>
            item.productId === productId ? { ...item, quantity: nextQty } : item
          )
        : [...prev, { productId, quantity: nextQty }];

      commitCart(nextCart);

      if (!options?.silent) {
        if (capped) {
          showToast(
            `Added ${added}x ${productName} (capped at ${maxAllowed} available).`,
            "warning"
          );
        } else {
          showToast(
            added > 1
              ? `Added ${added}x ${productName} to cart`
              : `Added ${productName} to cart`,
            "success"
          );
        }
      }

      return {
        ok: true,
        added,
        newQuantity: nextQty,
        capped,
      };
    },
    [commitCart, showToast]
  );

  const updateCartQuantity = useCallback(
    (
      productId: string,
      quantity: number,
      options?: { productName?: string; maxQuantity?: number }
    ) => {
      const prev = cartRef.current;
      const existing = prev.find((item) => item.productId === productId);
      if (!existing) return;

      const floorQty = Math.floor(quantity);
      if (!Number.isFinite(floorQty) || floorQty <= 0) {
        const next = prev.filter((item) => item.productId !== productId);
        commitCart(next);
        if (options?.productName) {
          showToast(`Removed ${options.productName} from cart`, "info");
        }
        return;
      }

      const maxAllowed =
        typeof options?.maxQuantity === "number" && options.maxQuantity > 0
          ? Math.min(MAX_CART_LINE_QUANTITY, Math.floor(options.maxQuantity))
          : MAX_CART_LINE_QUANTITY;

      const clampedQty = Math.min(maxAllowed, floorQty);
      if (clampedQty !== existing.quantity) {
        const next = prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: clampedQty }
            : item
        );
        commitCart(next);
      }

      if (floorQty > maxAllowed && options?.productName) {
        showToast(
          `Maximum available quantity for ${options.productName} is ${maxAllowed}.`,
          "warning"
        );
      }
    },
    [commitCart, showToast]
  );

  const removeFromCart = useCallback(
    (productId: string, productName?: string) => {
      const prev = cartRef.current;
      const next = prev.filter((item) => item.productId !== productId);
      if (next.length === prev.length) return;
      commitCart(next);
      showToast(
        productName ? `Removed ${productName} from cart` : "Removed item from cart",
        "info"
      );
    },
    [commitCart, showToast]
  );

  const clearCart = useCallback(
    (silent = false) => {
      if (cartRef.current.length === 0) return;
      commitCart([]);
      if (!silent) {
        showToast("Cleared shopping cart", "info");
      }
    },
    [commitCart, showToast]
  );

  const consumeOrderedCartItems = useCallback(
    (orderedItems: Array<{ productId: string; quantity: number }>) => {
      if (orderedItems.length === 0 || cartRef.current.length === 0) return;
      const orderedQtyById = new Map<string, number>();
      for (const item of orderedItems) {
        const prevQty = orderedQtyById.get(item.productId) ?? 0;
        orderedQtyById.set(item.productId, prevQty + Math.max(0, item.quantity));
      }

      const next: CartItemInput[] = [];
      let changed = false;

      for (const line of cartRef.current) {
        const consumed = orderedQtyById.get(line.productId);
        if (typeof consumed !== "number" || consumed <= 0) {
          next.push(line);
          continue;
        }
        changed = true;
        const remaining = line.quantity - consumed;
        if (remaining > 0) {
          next.push({ productId: line.productId, quantity: remaining });
        }
      }

      if (changed) {
        commitCart(next);
      }
    },
    [commitCart]
  );

  const syncResolvedCartQuantities = useCallback(
    (updates: Array<{ productId: string; quantity: number }>) => {
      if (updates.length === 0) return;
      const updateMap = new Map(updates.map((u) => [u.productId, u.quantity]));
      let changed = false;
      const next = cartRef.current.map((item) => {
        const targetQty = updateMap.get(item.productId);
        if (
          typeof targetQty === "number" &&
          targetQty > 0 &&
          targetQty !== item.quantity
        ) {
          changed = true;
          return { ...item, quantity: targetQty };
        }
        return item;
      });
      if (changed) {
        commitCart(next);
      }
    },
    [commitCart]
  );

  const toggleWishlist = useCallback(
    (productId: string, productName: string) => {
      if (!SAFE_ID_REGEX.test(productId)) return;
      const prev = wishlistRef.current;
      const exists = prev.includes(productId);
      const next = exists
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      commitWishlist(next);
      showToast(
        exists
          ? `Removed ${productName} from wishlist`
          : `Saved ${productName} to wishlist`,
        exists ? "info" : "success"
      );
    },
    [commitWishlist, showToast]
  );

  const removeFromWishlist = useCallback(
    (productId: string, productName?: string) => {
      const prev = wishlistRef.current;
      const next = prev.filter((id) => id !== productId);
      if (next.length === prev.length) return;
      commitWishlist(next);
      showToast(
        productName
          ? `Removed ${productName} from wishlist`
          : "Removed item from wishlist",
        "info"
      );
    },
    [commitWishlist, showToast]
  );

  const clearWishlist = useCallback(() => {
    if (wishlistRef.current.length === 0) return;
    commitWishlist([]);
    showToast("Cleared saved wishlist", "info");
  }, [commitWishlist, showToast]);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated,
      cart,
      wishlistIds,
      cartCount,
      wishlistCount: wishlistIds.length,
      toastMessage: toastState?.message ?? null,
      toastType: toastState?.type ?? "success",
      getCartItemQuantity,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      consumeOrderedCartItems,
      syncResolvedCartQuantities,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
      isWishlisted,
      showToast,
      dismissToast,
    }),
    [
      hydrated,
      cart,
      wishlistIds,
      cartCount,
      toastState,
      getCartItemQuantity,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      consumeOrderedCartItems,
      syncResolvedCartQuantities,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
      isWishlisted,
      showToast,
      dismissToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
