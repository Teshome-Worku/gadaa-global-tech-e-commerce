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
  RefreshCw,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useResolvedStore } from "@/hooks/useResolvedStore";
import { formatEtbExact } from "@/lib/money";
import { StoreProductImage } from "@/components/StoreProductImage";
import { WishlistContentSkeleton } from "@/components/skeletons/StoreSkeletons";

export function WishlistView() {
  const {
    cartCount,
    addToCart,
    removeFromWishlist,
    clearWishlist,
    showToast,
  } = useStore();

  const { loading, refreshing, error, data, refresh } = useResolvedStore({
    includeCart: false,
    includeWishlist: true,
  });

  const [confirmClear, setConfirmClear] = useState(false);

  const items = data?.wishlistItems ?? [];
  const hasItems = items.length > 0;
  const availableItems = items.filter(
    (item) => !item.isRemoved && item.isAvailableForCart && item.product
  );

  function handleMoveToCart(item: (typeof items)[number]) {
    if (!item.product || !item.isAvailableForCart) return;
    const res = addToCart(item.product.id, item.product.shortName, 1, {
      maxQuantity: item.maxOrderQuantity,
      availability: item.product.availability,
      silent: true,
    });
    if (res.ok) {
      removeFromWishlist(item.productId);
      showToast(`Moved ${item.product.shortName} to cart`, "success");
    } else if (res.capped) {
      showToast(
        `Maximum available quantity (${item.maxOrderQuantity}) for ${item.product.shortName} is already in your cart.`,
        "warning"
      );
    }
  }

  function handleAddAllToCart() {
    if (availableItems.length === 0) return;
    let addedCount = 0;
    for (const item of availableItems) {
      if (!item.product) continue;
      const res = addToCart(item.product.id, item.product.shortName, 1, {
        maxQuantity: item.maxOrderQuantity,
        availability: item.product.availability,
        silent: true,
      });
      if (res.ok) addedCount += 1;
    }
    if (addedCount > 0) {
      showToast(
        `Added ${addedCount} available ${addedCount === 1 ? "item" : "items"} to cart`,
        "success"
      );
    } else {
      showToast(
        "All available wishlist items are already at maximum quantity in your cart.",
        "warning"
      );
    }
  }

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
          Saved Wishlist
        </span>
      </nav>

      {/* Heading & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
              Saved Wishlist
            </h1>
            {!loading && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-primary tabular-nums">
                {items.length} {items.length === 1 ? "saved item" : "saved items"}
              </span>
            )}
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Keep track of preferred hardware and move available items directly to your shopping cart.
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

          {hasItems && (
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing}
              aria-label="Refresh wishlist availability"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-secondary hover:border-light-secondary font-label text-label-md transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
            </button>
          )}

          {availableItems.length > 0 && (
            <button
              type="button"
              onClick={handleAddAllToCart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-md transition-colors"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>Add All Available to Cart</span>
            </button>
          )}

          {hasItems && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-error hover:text-light-error font-label text-label-md transition-colors"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Clear Wishlist</span>
            </button>
          )}

          {hasItems && confirmClear && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-light-error bg-light-error-container/40">
              <span className="font-label text-label-sm text-light-error">
                Clear all saved items?
              </span>
              <button
                type="button"
                onClick={() => {
                  clearWishlist();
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

      {/* Error State */}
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

      {/* Loading Skeleton */}
      {loading && <WishlistContentSkeleton />}

      {/* Empty Wishlist State */}
      {!loading && !hasItems && (
        <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-8 md:p-12 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary">
            <Heart className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Your wishlist is empty
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tap the heart icon on any product card or detail page to save electronics for later comparison.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-lg transition-colors"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            {cartCount > 0 && (
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary font-label text-label-lg transition-colors"
              >
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span>Go to Cart ({cartCount})</span>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Saved Items Grid */}
      {!loading && hasItems && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 items-stretch">
          {items.map((item) => {
            const product = item.product;

            if (item.isRemoved || !product) {
              return (
                <article
                  key={item.productId}
                  className="h-full flex flex-col justify-between rounded border border-light-error/60 bg-light-surface-container-lowest p-4 gap-4"
                >
                  <div className="flex flex-col gap-2">
                    <span className="inline-flex self-start px-2 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-[11px]">
                      Unavailable
                    </span>
                    <h2 className="font-headline text-title-md text-light-on-surface">
                      Product no longer available
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      This saved product is no longer listed in our live catalog.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromWishlist(item.productId)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant text-light-error hover:border-light-error font-label text-label-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Remove from Wishlist</span>
                  </button>
                </article>
              );
            }

            const isOutOfStock = !item.isAvailableForCart;
            const statusPillClass =
              product.availability === "In Stock"
                ? "bg-success-container text-on-success-container"
                : product.availability === "Out of Stock"
                ? "bg-light-error-container text-light-on-error-container"
                : "bg-warning-container text-on-warning-container";

            return (
              <article
                key={product.id}
                className="h-full flex flex-col justify-between rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 hover:border-light-secondary hover:shadow-card transition-all"
              >
                <div className="flex flex-col gap-3">
                  {/* Thumbnail + Remove Heart */}
                  <div
                    className={`relative w-full aspect-[4/3] rounded-sm border border-light-surface-container overflow-hidden ${
                      product.imageFit === "contain"
                        ? "bg-light-surface-container-lowest"
                        : "bg-light-surface-container-low"
                    }`}
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      aria-label={`View ${product.name}`}
                      className="block w-full h-full relative"
                    >
                      <StoreProductImage
                        src={product.image}
                        alt={product.imageAlt}
                        imageFit={product.imageFit}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        removeFromWishlist(product.id, product.shortName)
                      }
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-secondary bg-light-secondary text-light-on-secondary hover:opacity-90 transition-opacity"
                    >
                      <Heart className="w-4 h-4" fill="currentColor" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Brand + Availability */}
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="font-label text-label-sm text-light-secondary uppercase tracking-wide">
                      {product.brand}
                    </span>
                    <span
                      role="status"
                      className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${statusPillClass}`}
                    >
                      {product.availability}
                    </span>
                  </div>

                  {/* Title & Specs */}
                  <div className="flex flex-col gap-1">
                    <h2 className="font-headline text-title-md text-light-on-surface leading-snug line-clamp-2">
                      <Link
                        href={`/products/${product.slug}`}
                        className="hover:text-light-secondary transition-colors"
                      >
                        {product.name}
                      </Link>
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                      {product.shortSpecifications}
                    </p>
                  </div>
                </div>

                {/* Footer: Price + Actions */}
                <footer className="mt-4 pt-3 border-t border-light-surface-container flex flex-col gap-3">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-mono text-title-md text-light-primary tabular-nums">
                      {formatEtbExact(product.price)}
                    </span>
                    {product.originalPrice &&
                      product.originalPrice > product.price && (
                        <span className="font-mono text-mono-sm text-light-outline line-through tabular-nums">
                          {formatEtbExact(product.originalPrice)}
                        </span>
                      )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleMoveToCart(item)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-md transition-colors disabled:opacity-45 disabled:pointer-events-none"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isOutOfStock ? "Out of Stock" : "Move to Cart"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        removeFromWishlist(product.id, product.shortName)
                      }
                      aria-label={`Remove ${product.shortName}`}
                      className="inline-flex items-center justify-center px-2.5 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:border-light-error hover:text-light-error transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
