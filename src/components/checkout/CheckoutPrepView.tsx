"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Home,
  MessageCircle,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { useResolvedStore } from "@/hooks/useResolvedStore";
import { formatEtbExact } from "@/lib/money";
import { STORE_INFO } from "@/lib/types/catalog";

export function CheckoutPrepView() {
  const { loading, data } = useResolvedStore({
    includeCart: true,
    includeWishlist: false,
  });

  const validLines =
    data?.cartLines.filter((l) => l.isAvailableForCheckout && l.product) ?? [];
  const summary = data?.summary;

  return (
    <div className="max-w-[1360px] mx-auto w-full px-4 md:px-6 py-5 md:py-8 flex flex-col gap-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-body-sm text-light-on-surface-variant"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1 hover:text-light-secondary transition-colors"
        >
          <Home className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Home</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-light-outline" aria-hidden="true" />
        <Link
          href="/cart"
          className="hover:text-light-secondary transition-colors"
        >
          Shopping Cart
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-light-outline" aria-hidden="true" />
        <span className="font-label text-label-md text-light-on-surface">
          Checkout Preview
        </span>
      </nav>

      {/* Phase 5 Handoff Notice */}
      <section className="rounded border border-light-secondary/40 bg-light-surface-container-lowest p-6 md:p-8 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-secondary">
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>Phase 5 Checkout Module — Coming Next</span>
          </span>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Shopping Cart</span>
          </Link>
        </div>

        <div className="flex flex-col gap-2 max-w-2xl">
          <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
            Checkout Preparation
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Online customer details, order submission, inventory reservation, and Ethiopian payment integrations are scheduled for Phase 5. No payment has been processed and no order has been placed yet.
          </p>
        </div>

        {/* Live Cart Preview for Phase 5 */}
        {loading ? (
          <div className="h-36 rounded border border-light-outline-variant bg-light-surface-container-low animate-pulse" />
        ) : validLines.length === 0 || !summary ? (
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <p className="font-body text-body-md text-light-on-surface-variant">
                Your shopping cart has no active checkout items right now.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center justify-center px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-md shrink-0"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 md:p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Verified Cart Snapshot ({summary.checkoutUnits}{" "}
                  {summary.checkoutUnits === 1 ? "unit" : "units"})
                </h2>
              </div>
              <span className="font-mono text-title-md text-light-primary tabular-nums font-semibold">
                {formatEtbExact(summary.subtotalEtb)}
              </span>
            </div>

            <ul className="divide-y divide-light-outline-variant/60">
              {validLines.map((line) => (
                <li
                  key={line.productId}
                  className="py-2.5 flex items-center justify-between gap-4 text-body-md"
                >
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-light-on-surface truncate">
                      {line.product!.name}
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {line.quantity} × {formatEtbExact(line.product!.price)}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                    {formatEtbExact(line.lineSubtotal)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary font-label text-label-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to Cart</span>
          </Link>
          <a
            href={STORE_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-whatsapp hover:opacity-95 text-on-whatsapp font-label text-label-lg transition-opacity"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Confirm Directly via WhatsApp Desk</span>
          </a>
        </div>
      </section>
    </div>
  );
}
