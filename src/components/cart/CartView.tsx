"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  RefreshCw,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useResolvedStore } from "@/hooks/useResolvedStore";
import { formatEtbExact } from "@/lib/money";
import { STORE_INFO } from "@/lib/types/catalog";
import { StoreProductImage } from "@/components/StoreProductImage";
import { QuantitySelector } from "@/components/product/QuantitySelector";

export function CartView() {
  const {
    wishlistCount,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const {
    loading,
    error,
    data,
    notices,
    dismissNotices,
    refresh,
  } = useResolvedStore({ includeCart: true, includeWishlist: false });

  const [confirmClear, setConfirmClear] = useState(false);

  const lines = data?.cartLines ?? [];
  const summary = data?.summary;
  const hasItems = lines.length > 0;

  const validLines = lines.filter(
    (line) => line.isAvailableForCheckout && line.product
  );
  const waCartLines = validLines
    .slice(0, 8)
    .map(
      (line) =>
        `- ${line.quantity}x ${line.product!.shortName} (${formatEtbExact(line.lineSubtotal)})`
    )
    .join("\n");
  const waMessage = encodeURIComponent(
    `Hello Gadaa Global Technologies, I'd like to confirm stock and order details for my cart:\n${waCartLines}${
      summary ? `\nEstimated Subtotal: ${formatEtbExact(summary.subtotalEtb)}` : ""
    }`
  );
  const waHref = `https://wa.me/251900011333?text=${waMessage}`;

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
        <span className="font-label text-label-md text-light-on-surface">
          Shopping Cart
        </span>
      </nav>

      {/* Page Heading & Top Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
              Shopping Cart
            </h1>
            {!loading && summary && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-primary tabular-nums">
                {summary.checkoutUnits} {summary.checkoutUnits === 1 ? "unit" : "units"}
              </span>
            )}
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Live ETB pricing and stock verified directly against the Gadaa catalog database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary hover:text-light-secondary font-label text-label-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Continue Shopping</span>
          </Link>

          {hasItems && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-error hover:text-light-error font-label text-label-md transition-colors"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Clear Cart</span>
            </button>
          )}

          {hasItems && confirmClear && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-light-error bg-light-error-container/40">
              <span className="font-label text-label-sm text-light-error">
                Clear all items?
              </span>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setConfirmClear(false);
                }}
                className="px-2.5 py-1 rounded bg-light-error text-white font-label text-label-sm hover:opacity-95"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Server Verification Error */}
      {error && (
        <div
          role="alert"
          className="rounded border border-light-error bg-light-error-container/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-light-on-error-container">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-body text-body-md">{error}</span>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-md hover:border-light-secondary"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Stock / Availability Adjustment Notices */}
      {notices.length > 0 && (
        <div
          role="status"
          className="rounded border border-warning bg-warning-container/60 px-4 py-3 flex items-start justify-between gap-3 text-on-warning-container"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-label text-label-md">
                Cart updated based on current catalog availability
              </p>
              <ul className="list-disc pl-4 font-body text-body-sm space-y-0.5">
                {notices.map((notice) => (
                  <li key={notice}>{notice}</li>
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissNotices}
            aria-label="Dismiss stock notice"
            className="p-1 rounded hover:bg-black/5"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="h-36 rounded border border-light-outline-variant bg-light-surface-container-lowest animate-pulse"
              />
            ))}
          </div>
          <div className="lg:col-span-4 h-72 rounded border border-light-outline-variant bg-light-surface-container-lowest animate-pulse" />
        </div>
      )}

      {/* Empty Cart State */}
      {!loading && !hasItems && (
        <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-8 md:p-12 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary">
            <ShoppingCart className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Your shopping cart is empty
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Browse laptops, smartphones, printers, cameras, and accessories to add items to your cart.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-lg transition-colors"
            >
              <span>Browse All Products</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            {wishlistCount > 0 && (
              <Link
                href="/wishlist"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary font-label text-label-lg transition-colors"
              >
                <Heart className="w-4 h-4" aria-hidden="true" />
                <span>View Wishlist ({wishlistCount})</span>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Main Two-Column Cart Layout */}
      {!loading && hasItems && summary && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Cart Items */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {lines.map((line) => {
              const product = line.product;

              if (line.isRemoved || !product) {
                return (
                  <article
                    key={line.productId}
                    className="rounded border border-light-error/60 bg-light-surface-container-lowest p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 rounded-sm border border-light-surface-container bg-light-surface-container-low flex items-center justify-center shrink-0 text-light-error">
                        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex self-start px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px]">
                          Unavailable
                        </span>
                        <h2 className="font-headline text-title-sm text-light-on-surface">
                          Product no longer available
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {line.adjustmentReason ??
                            "This product has been removed from the catalog."}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(line.productId)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant text-light-error hover:border-light-error font-label text-label-md shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </article>
                );
              }

              const wishlisted = isWishlisted(product.id);
              const isUnavailable = !line.isAvailableForCheckout;

              const statusBadgeClass =
                product.availability === "In Stock"
                  ? "bg-success-container text-on-success-container"
                  : product.availability === "Out of Stock"
                  ? "bg-light-error-container text-light-on-error-container"
                  : "bg-warning-container text-on-warning-container";

              return (
                <article
                  key={product.id}
                  className={`rounded border bg-light-surface-container-lowest p-4 flex flex-col sm:flex-row gap-4 ${
                    isUnavailable
                      ? "border-light-error/60"
                      : "border-light-outline-variant"
                  }`}
                >
                  {/* Thumbnail */}
                  <Link
                    href={`/products/${product.slug}`}
                    aria-label={`View ${product.name}`}
                    className={`relative w-full sm:w-32 aspect-[4/3] sm:aspect-square shrink-0 rounded-sm border border-light-surface-container overflow-hidden ${
                      product.imageFit === "contain"
                        ? "bg-light-surface-container-lowest"
                        : "bg-light-surface-container-low"
                    }`}
                  >
                    <StoreProductImage
                      src={product.image}
                      alt={product.imageAlt}
                      imageFit={product.imageFit}
                      sizes="(max-width: 640px) 100vw, 128px"
                    />
                  </Link>

                  {/* Product Details + Controls */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center flex-wrap gap-2">
                          <span className="font-label text-label-sm text-light-secondary uppercase tracking-wide">
                            {product.brand}
                          </span>
                          <span className="font-mono text-mono-sm text-light-outline">
                            {product.sku}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${statusBadgeClass}`}
                          >
                            {product.availability}
                          </span>
                        </div>

                        <h2 className="font-headline text-title-md text-light-on-surface leading-snug line-clamp-2">
                          <Link
                            href={`/products/${product.slug}`}
                            className="hover:text-light-secondary transition-colors"
                          >
                            {product.name}
                          </Link>
                        </h2>

                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="font-mono text-mono-md text-light-primary tabular-nums">
                            {formatEtbExact(product.price)}
                          </span>
                          {product.originalPrice &&
                            product.originalPrice > product.price && (
                              <span className="font-mono text-mono-sm text-light-outline line-through tabular-nums">
                                {formatEtbExact(product.originalPrice)}
                              </span>
                            )}
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            per unit
                          </span>
                        </div>
                      </div>

                      {/* Line Subtotal (Desktop top-right) */}
                      <div className="hidden sm:flex flex-col items-end shrink-0">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Line Subtotal
                        </span>
                        <span className="font-mono text-title-md text-light-primary tabular-nums font-semibold">
                          {isUnavailable
                            ? "Excluded"
                            : formatEtbExact(line.lineSubtotal)}
                        </span>
                      </div>
                    </div>

                    {line.adjustmentReason && (
                      <p className="font-body text-body-sm text-on-warning-container bg-warning-container/60 border border-warning/40 rounded-sm px-2.5 py-1.5">
                        {line.adjustmentReason}
                      </p>
                    )}

                    {/* Bottom Controls: Quantity + Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-surface-container">
                      <div className="flex flex-wrap items-center gap-3">
                        {!isUnavailable ? (
                          <>
                            <QuantitySelector
                              compact
                              allowZeroRemove
                              label={`Quantity for ${product.shortName}`}
                              quantity={line.quantity}
                              min={1}
                              max={line.maxOrderQuantity}
                              onChange={(nextQty) =>
                                updateCartQuantity(product.id, nextQty, {
                                  productName: product.shortName,
                                  maxQuantity: line.maxOrderQuantity,
                                })
                              }
                            />
                            <span className="font-body text-body-sm text-light-on-surface-variant">
                              {product.availability === "Available on Request"
                                ? `Max ${line.maxOrderQuantity} per request`
                                : `${line.maxOrderQuantity} in stock`}
                            </span>
                          </>
                        ) : (
                          <span className="font-label text-label-md text-light-error">
                            Remove this item to clean up your cart
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                        {/* Mobile Line Subtotal */}
                        <span className="sm:hidden font-mono text-title-sm text-light-primary tabular-nums font-semibold">
                          {isUnavailable
                            ? "Excluded"
                            : formatEtbExact(line.lineSubtotal)}
                        </span>

                        <div className="flex items-center gap-2 ml-auto">
                          <button
                            type="button"
                            onClick={() =>
                              toggleWishlist(product.id, product.shortName)
                            }
                            aria-pressed={wishlisted}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border font-label text-label-sm transition-colors ${
                              wishlisted
                                ? "border-light-secondary bg-light-surface-container-low text-light-secondary"
                                : "border-light-outline-variant text-light-on-surface-variant hover:border-light-secondary hover:text-light-secondary"
                            }`}
                          >
                            <Heart
                              className="w-3.5 h-3.5"
                              fill={wishlisted ? "currentColor" : "none"}
                              aria-hidden="true"
                            />
                            <span>{wishlisted ? "Saved" : "Save"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(product.id, product.shortName)
                            }
                            aria-label={`Remove ${product.shortName} from cart`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:border-light-error hover:text-light-error font-label text-label-sm transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right: Order Summary */}
          <aside
            aria-label="Order Summary"
            className="lg:col-span-4 lg:sticky lg:top-[calc(var(--site-header-height)+16px)] rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-light-surface-container">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Order Summary
              </h2>
              <button
                type="button"
                onClick={refresh}
                aria-label="Refresh stock and prices"
                className="inline-flex items-center gap-1 font-label text-label-sm text-light-secondary hover:underline"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Refresh</span>
              </button>
            </div>

            <div className="flex flex-col gap-2.5 text-body-md">
              <div className="flex items-center justify-between gap-2">
                <span className="text-light-on-surface-variant">
                  Cart Subtotal ({summary.checkoutUnits}{" "}
                  {summary.checkoutUnits === 1 ? "item" : "items"})
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatEtbExact(summary.subtotalEtb)}
                </span>
              </div>

              {summary.savingsEtb > 0 && (
                <div className="flex items-center justify-between gap-2 text-on-success-container">
                  <span>Catalog Savings</span>
                  <span className="font-mono text-mono-md tabular-nums">
                    -{formatEtbExact(summary.savingsEtb)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-light-on-surface-variant">
                  Bole Showroom Pickup
                </span>
                <span className="font-label text-label-md text-light-primary">
                  Free
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-light-outline-variant flex items-baseline justify-between gap-2">
              <span className="font-headline text-title-md text-light-on-surface">
                Estimated Total
              </span>
              <span className="font-mono text-headline-sm text-light-primary tabular-nums font-semibold">
                {formatEtbExact(summary.subtotalEtb)}
              </span>
            </div>

            {summary.unavailableItemCount > 0 && (
              <p className="rounded-sm bg-light-error-container/50 border border-light-error/40 px-3 py-2 font-body text-body-sm text-light-on-error-container">
                {summary.unavailableItemCount} unavailable{" "}
                {summary.unavailableItemCount === 1 ? "item is" : "items are"}{" "}
                excluded from the subtotal.
              </p>
            )}

            <div className="flex flex-col gap-2.5 pt-1">
              {summary.canProceedToCheckout ? (
                <Link
                  href="/checkout"
                  className="w-full h-11 px-4 rounded bg-light-secondary hover:bg-light-secondary-container text-light-on-secondary font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full h-11 px-4 rounded bg-light-surface-container text-light-outline border border-light-outline-variant font-label text-label-lg cursor-not-allowed"
                >
                  Proceed to Checkout
                </button>
              )}

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 px-4 rounded bg-whatsapp hover:opacity-95 text-on-whatsapp font-label text-label-md inline-flex items-center justify-center gap-2 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>

            <div className="rounded-sm bg-light-surface-container-low border border-light-outline-variant/80 p-3 flex items-start gap-2 text-body-sm text-light-on-surface-variant">
              <MapPin
                className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Pickup &amp; hardware inspection available at{" "}
                <strong className="text-light-on-surface font-medium">
                  {STORE_INFO.shortAddress}
                </strong>
                .
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
