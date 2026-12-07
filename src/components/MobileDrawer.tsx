"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Headphones,
  Heart,
  Home,
  Info,
  LayoutGrid,
  MessageCircle,
  User,
  X,
} from "lucide-react";
import { CATEGORIES, STORE_INFO } from "@/data/catalog";
import { CategoryIcon } from "./CategoryIcon";
import { useStore } from "@/context/StoreContext";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const { wishlistCount } = useStore();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation Drawer"
    >
      {/* Dimmed Scrim */}
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
        className="fixed inset-0 bg-light-primary/70 transition-opacity duration-surface-enter"
      />

      {/* Drawer Panel matching Stitch 11.10 */}
      <aside className="relative z-10 w-[318px] max-w-[85vw] h-full bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between overflow-y-auto">
        <div className="flex flex-col">
          {/* Drawer Top Brand & Close Button */}
          <div className="px-4 py-3.5 bg-light-primary text-light-on-primary flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-white p-0.5 relative overflow-hidden shrink-0">
                <Image
                  src="/images/gadaa-emblem.png"
                  alt="Gadaa Global Technologies logo"
                  fill
                  sizes="40px"
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-sm font-bold text-light-on-primary leading-tight">
                  {STORE_INFO.shortName}
                </span>
                <span className="font-label text-label-sm font-semibold text-light-on-primary-container uppercase tracking-wider">
                  {STORE_INFO.code}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="w-9 h-9 rounded border border-light-outline flex items-center justify-center text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Primary Categories & Shop Links */}
          <nav
            aria-label="Store Categories"
            className="p-3 flex flex-col gap-1 border-b border-light-outline-variant"
          >
            <span className="px-3 py-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
              Browse Store
            </span>

            <Link
              href="/"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded bg-light-surface-container-low text-light-secondary font-label text-label-lg"
            >
              <span className="flex items-center gap-3">
                <Home className="w-5 h-5" aria-hidden="true" />
                <span>Home</span>
              </span>
            </Link>

            <Link
              href="/products"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded text-light-on-surface hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change"
            >
              <span className="flex items-center gap-3">
                <LayoutGrid
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
                <span>All Products</span>
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {STORE_INFO.totalCatalogCount}
              </span>
            </Link>

            {CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                onClick={onClose}
                className="flex items-center justify-between px-3 py-2.5 rounded text-light-on-surface hover:bg-light-surface-container-low font-body text-body-md transition-colors duration-state-change"
              >
                <span className="flex items-center gap-3">
                  <CategoryIcon
                    name={category.iconName}
                    className="w-5 h-5 text-light-on-surface-variant"
                  />
                  <span>{category.name}</span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {category.count}
                </span>
              </Link>
            ))}
          </nav>

          {/* Account & Info Links */}
          <div className="p-3 flex flex-col gap-1">
            <span className="px-3 py-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
              Account &amp; Store
            </span>
            <Link
              href="/contact"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2 rounded text-light-on-surface hover:bg-light-surface-container-low font-body text-body-md transition-colors duration-state-change"
            >
              <User
                className="w-5 h-5 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <span>Customer Support</span>
            </Link>
            <Link
              href="/wishlist"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2 rounded text-light-on-surface hover:bg-light-surface-container-low font-body text-body-md transition-colors duration-state-change"
            >
              <span className="flex items-center gap-3">
                <Heart
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
                <span>Wishlist</span>
              </span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm tabular-nums">
                {wishlistCount}
              </span>
            </Link>
            <Link
              href="/about"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2 rounded text-light-on-surface hover:bg-light-surface-container-low font-body text-body-md transition-colors duration-state-change"
            >
              <Info
                className="w-5 h-5 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <span>About Gadaa</span>
            </Link>
            <Link
              href="/contact"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2 rounded text-light-on-surface hover:bg-light-surface-container-low font-body text-body-md transition-colors duration-state-change"
            >
              <Headphones
                className="w-5 h-5 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <span>Contact &amp; Support</span>
            </Link>
          </div>
        </div>

        {/* Drawer Footer: Bole Address & WhatsApp CTA */}
        <div className="p-4 bg-light-surface-container-low border-t border-light-outline-variant flex flex-col gap-2.5">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface">
              {STORE_INFO.shortAddress}
            </span>
            <span className="font-mono text-mono-sm text-light-primary tabular-nums">
              {STORE_INFO.phoneDisplay}
            </span>
          </div>
          <a
            href={STORE_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-3 rounded bg-success text-on-success font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity duration-state-change"
          >
            <MessageCircle className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Inquire on WhatsApp</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
