"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headphones, Home, LayoutGrid, ShoppingCart } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function MobileBottomNav() {
  const { cartCount } = useStore();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isProducts = pathname?.startsWith("/products");
  const isCart = pathname === "/cart";
  const isContact = pathname === "/contact";

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden sticky bottom-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 py-2 grid grid-cols-4 gap-1 text-center"
    >
      <Link
        href="/"
        className={`flex flex-col items-center gap-0.5 py-0.5 transition-colors ${
          isHome
            ? "text-light-secondary"
            : "text-light-on-surface-variant hover:text-light-secondary"
        }`}
      >
        <Home className="w-5 h-5" aria-hidden="true" />
        <span className="font-label text-label-sm">Home</span>
      </Link>
      <Link
        href="/products"
        className={`flex flex-col items-center gap-0.5 py-0.5 transition-colors ${
          isProducts
            ? "text-light-secondary"
            : "text-light-on-surface-variant hover:text-light-secondary"
        }`}
      >
        <LayoutGrid className="w-5 h-5" aria-hidden="true" />
        <span className="font-label text-label-sm">Shop</span>
      </Link>
      <Link
        href="/cart"
        className={`relative flex flex-col items-center gap-0.5 py-0.5 transition-colors ${
          isCart
            ? "text-light-secondary"
            : "text-light-on-surface-variant hover:text-light-secondary"
        }`}
      >
        <span className="relative inline-flex">
          <ShoppingCart className="w-5 h-5" aria-hidden="true" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-[10px] leading-none tabular-nums">
              {cartCount}
            </span>
          )}
        </span>
        <span className="font-label text-label-sm">Cart</span>
      </Link>
      <Link
        href="/contact"
        className={`flex flex-col items-center gap-0.5 py-0.5 transition-colors ${
          isContact
            ? "text-light-secondary"
            : "text-light-on-surface-variant hover:text-light-secondary"
        }`}
      >
        <Headphones className="w-5 h-5" aria-hidden="true" />
        <span className="font-label text-label-sm">Contact</span>
      </Link>
    </nav>
  );
}
