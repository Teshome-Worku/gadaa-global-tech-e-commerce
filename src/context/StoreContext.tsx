"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface CartItem {
  productId: string;
  quantity: number;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlistIds: string[];
  cartCount: number;
  wishlistCount: number;
  toastMessage: string | null;
  addToCart: (productId: string, productName: string, quantity?: number) => void;
  toggleWishlist: (productId: string, productName: string) => void;
  isWishlisted: (productId: string) => boolean;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "gadaa_ggt_cart_v1";
const WISHLIST_STORAGE_KEY = "gadaa_ggt_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        const parsedW = JSON.parse(savedWishlist);
        if (Array.isArray(parsedW)) setWishlistIds(parsedW);
      }
    } catch {
      // Ignore storage access failures in restricted browsing contexts
    }
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = useCallback(
    (productId: string, productName: string, quantity = 1) => {
      const safeQty = Math.max(1, Math.floor(quantity));
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        const next = existing
          ? prev.map((item) =>
              item.productId === productId
                ? { ...item, quantity: item.quantity + safeQty }
                : item
            )
          : [...prev, { productId, quantity: safeQty }];
        try {
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage write errors
        }
        return next;
      });
      setToastMessage(
        safeQty > 1
          ? `Added ${safeQty}x ${productName} to cart`
          : `Added ${productName} to cart`
      );
    },
    []
  );

  const toggleWishlist = useCallback(
    (productId: string, productName: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        try {
          localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage write errors
        }
        setToastMessage(
          exists
            ? `Removed ${productName} from wishlist`
            : `Saved ${productName} to wishlist`
        );
        return next;
      });
    },
    []
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlistIds,
      cartCount,
      wishlistCount: wishlistIds.length,
      toastMessage,
      addToCart,
      toggleWishlist,
      isWishlisted,
      dismissToast,
    }),
    [
      cart,
      wishlistIds,
      cartCount,
      toastMessage,
      addToCart,
      toggleWishlist,
      isWishlisted,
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
