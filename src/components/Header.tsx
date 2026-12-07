"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShoppingCart,
} from "lucide-react";
import { CATEGORIES, STORE_INFO } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { SearchBar } from "./SearchBar";
import { MobileDrawer } from "./MobileDrawer";

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const { cartCount, wishlistCount } = useStore();
  const isHome = pathname === "/";
  const isProducts = pathname?.startsWith("/products");

  useEffect(() => {
    const headerEl = headerRef.current;
    if (!headerEl) return;

    const syncHeight = () => {
      const height = Math.round(headerEl.getBoundingClientRect().height);
      if (height > 0) {
        document.documentElement.style.setProperty(
          "--site-header-height",
          `${height}px`
        );
      }
    };

    syncHeight();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", syncHeight);
      return () => window.removeEventListener("resize", syncHeight);
    }

    const observer = new ResizeObserver(syncHeight);
    observer.observe(headerEl);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant"
      >
        {/* Desktop Top Utility Bar */}
        <div className="hidden md:block bg-light-primary text-light-on-primary">
          <div className="max-w-[1360px] mx-auto px-6 py-2 flex items-center justify-between gap-4 text-body-sm">
            <div className="flex items-center gap-4 lg:gap-5 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-light-on-primary-container whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="lg:hidden">{STORE_INFO.city}</span>
                <span className="hidden lg:inline">{STORE_INFO.address}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm tabular-nums text-light-on-primary shrink-0">
                <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <a
                  href="tel:+251900011333"
                  className="hover:text-light-on-primary-container transition-colors"
                >
                  0900 011 333
                </a>
                <span aria-hidden="true" className="text-light-outline">
                  |
                </span>
                <a
                  href="tel:+251917669119"
                  className="hover:text-light-on-primary-container transition-colors"
                >
                  0917 669 119
                </a>
              </span>
            </div>

            <div className="flex items-center gap-5 shrink-0 font-label text-label-md">
              <Link
                href="/about"
                className="text-light-on-primary-container hover:text-light-on-primary transition-colors"
              >
                About Gadaa
              </Link>
              <Link
                href="/contact"
                className="text-light-on-primary-container hover:text-light-on-primary transition-colors"
              >
                Contact &amp; Support
              </Link>
              <a
                href={STORE_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-success-container hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Header Row (Desktop + Mobile) */}
        <div className="max-w-[1360px] mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3 md:gap-6">
          {/* Brand + Mobile Menu Button */}
          <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface hover:border-light-secondary transition-colors duration-state-change"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-3 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary rounded-sm"
            >
              <div className="w-11 h-11 md:w-14 md:h-14 rounded-full border border-light-outline-variant bg-white p-0.5 relative overflow-hidden shrink-0 shadow-sm">
                <Image
                  src="/images/gadaa-emblem.png"
                  alt="Gadaa Global Technologies logo"
                  fill
                  sizes="(max-width: 768px) 44px, 56px"
                  className="object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-sm md:text-title-lg font-bold text-light-primary leading-tight tracking-tight">
                  {STORE_INFO.shortName}
                </span>
                <span className="font-label text-[11px] md:text-label-md font-semibold text-light-secondary uppercase tracking-wider leading-tight">
                  {STORE_INFO.code}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Search Input */}
          <div className="hidden md:flex flex-1 max-w-2xl">
            <SearchBar placeholder="Search smartphones, laptops, printers, cameras, accessories..." />
          </div>

          {/* Action Icons (Wishlist & Cart) */}
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistCount})`}
              className="relative inline-flex items-center justify-center w-9 h-9 md:w-auto md:h-10 md:px-3.5 md:gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary hover:text-light-secondary transition-colors duration-state-change"
            >
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="hidden lg:inline font-label text-label-lg">
                Wishlist
              </span>
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 md:static inline-flex items-center justify-center min-w-[18px] h-[18px] md:min-w-[20px] md:h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label={`Shopping Cart (${cartCount})`}
              className="relative inline-flex items-center justify-center w-9 h-9 md:w-auto md:h-10 md:px-4 md:gap-2 rounded border border-light-outline-variant md:border-light-primary bg-light-surface-container-lowest md:bg-light-primary text-light-primary md:text-light-on-primary hover:opacity-95 transition-opacity duration-state-change"
            >
              <ShoppingCart className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="hidden md:inline font-label text-label-lg">
                Cart
              </span>
              <span className="absolute -top-1.5 -right-1.5 md:static inline-flex items-center justify-center min-w-[18px] h-[18px] md:min-w-[20px] md:h-5 px-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm tabular-nums">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Search Row (matching Stitch 11.1) */}
        <div className="px-4 pb-3 md:hidden">
          <SearchBar compact placeholder="Search phones, laptops, printers..." />
        </div>

        {/* Desktop Secondary Category Navigation Bar */}
        <nav
          aria-label="Primary Categories"
          className="hidden md:block border-t border-light-surface-container bg-light-surface-container-lowest"
        >
          <div className="max-w-[1360px] mx-auto px-4 md:px-6 flex items-center justify-between gap-2 lg:gap-4 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-0.5 lg:gap-1 py-1.5">
              <Link
                href="/"
                className={`px-2 lg:px-3 py-1.5 rounded font-label text-label-md lg:text-label-lg whitespace-nowrap transition-colors duration-state-change ${
                  isHome
                    ? "text-light-secondary bg-light-surface-container-low"
                    : "text-light-on-surface hover:text-light-secondary hover:bg-light-surface-container-low"
                }`}
              >
                Home
              </Link>
              <Link
                href="/products"
                className={`px-2 lg:px-3 py-1.5 rounded font-label text-label-md lg:text-label-lg transition-colors duration-state-change whitespace-nowrap inline-flex items-center gap-1.5 ${
                  isProducts
                    ? "text-light-secondary bg-light-surface-container-low"
                    : "text-light-on-surface hover:text-light-secondary hover:bg-light-surface-container-low"
                }`}
              >
                <span>All Products</span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {STORE_INFO.totalCatalogCount}
                </span>
              </Link>
              {CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  href={`/products?category=${category.slug}`}
                  className="px-2 lg:px-3 py-1.5 rounded font-body text-body-sm lg:text-body-md text-light-on-surface-variant hover:text-light-secondary hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
                >
                  {category.name}
                </Link>
              ))}
            </div>

            <a
              href="#bole-showroom"
              className="hidden xl:inline-flex items-center gap-1.5 py-1.5 font-label text-label-md text-light-secondary hover:underline whitespace-nowrap shrink-0"
            >
              <span>Bole Showroom Pickup</span>
            </a>
          </div>
        </nav>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
