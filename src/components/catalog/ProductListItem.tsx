"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import {
  formatEtb,
  getMaxOrderQuantity,
  type CatalogProduct,
} from "@/lib/types/catalog";
import { useStore } from "@/context/StoreContext";

interface ProductListItemProps {
  product: CatalogProduct;
}

export function ProductListItem({ product }: ProductListItemProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const isCutout = product.imageFit === "contain";
  const maxOrderQuantity = getMaxOrderQuantity(product);
  const isOutOfStock = maxOrderQuantity <= 0;

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : 0;

  const statusPillClass =
    product.availability === "In Stock"
      ? "bg-success-container text-on-success-container"
      : product.availability === "Out of Stock"
      ? "bg-light-error-container text-light-on-error-container"
      : "bg-warning-container text-on-warning-container";

  const specPairs = Object.entries(product.specifications)
    .filter(([, v]) => Boolean(v))
    .slice(0, 4);

  return (
    <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 hover:border-light-secondary hover:shadow-card transition-all duration-state-change ease-state-change flex flex-col sm:flex-row gap-4 sm:gap-5">
      {/* Left Thumbnail */}
      <div
        className={`relative w-full sm:w-52 md:w-60 aspect-[4/3] shrink-0 rounded-sm ${
          isCutout
            ? "bg-light-surface-container-lowest"
            : "bg-light-surface-container-low"
        } border border-light-surface-container overflow-hidden`}
      >
        <Link
          href={`/products/${product.slug}`}
          className="block w-full h-full relative"
          aria-label={`View ${product.name}`}
        >
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, 240px"
            className={
              isCutout
                ? "object-contain p-3"
                : "object-cover object-center hover:scale-[1.02] transition-transform duration-surface-enter"
            }
          />
        </Link>

        {discountPct > 0 && (
          <span className="absolute top-2 left-2 inline-flex items-center px-2 py-0.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-[11px] leading-4 tabular-nums pointer-events-none">
            -{discountPct}%
          </span>
        )}
      </div>

      {/* Middle Details + Right Price Column */}
      <div className="flex-1 min-w-0 flex flex-col lg:flex-row justify-between gap-4">
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex items-center flex-wrap gap-2">
            <span className="font-label text-label-md text-light-secondary uppercase tracking-wide">
              {product.brand}
            </span>
            <span className="text-light-outline-variant" aria-hidden="true">
              •
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {product.categoryLabel}
            </span>
            <span
              role="status"
              className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${statusPillClass}`}
            >
              {product.availability}
            </span>
            {product.condition === "Refurbished" && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface font-label text-[11px] leading-4">
                Refurbished
              </span>
            )}
          </div>

          <h3 className="font-headline text-title-lg text-light-on-surface leading-snug">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-light-secondary transition-colors duration-state-change"
            >
              {product.name}
            </Link>
          </h3>

          <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
            {product.description}
          </p>

          {specPairs.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {specPairs.map(([key, value]) => (
                <span
                  key={key}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-light-surface-container-low border border-light-surface-container font-mono text-mono-sm text-light-on-surface"
                >
                  {value}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Price & Action Controls */}
        <div className="lg:w-52 shrink-0 flex flex-col justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-light-surface-container lg:pl-5">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              SKU: {product.sku}
            </span>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-mono text-title-lg text-light-primary tabular-nums">
                {formatEtb(product.price)}
              </span>
              {product.originalPrice &&
                product.originalPrice > product.price && (
                  <span className="font-mono text-mono-sm text-light-outline line-through tabular-nums">
                    {formatEtb(product.originalPrice)}
                  </span>
                )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() =>
                  addToCart(product.id, product.shortName, 1, {
                    maxQuantity: maxOrderQuantity,
                    availability: product.availability,
                  })
                }
                className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container transition-colors duration-state-change disabled:opacity-45 disabled:pointer-events-none"
              >
                <span className="font-label text-label-md">
                  {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.shortName)}
                aria-label={
                  wishlisted
                    ? `Remove ${product.name} from wishlist`
                    : `Add ${product.name} to wishlist`
                }
                aria-pressed={wishlisted}
                className={`inline-flex items-center justify-center w-9 h-9 rounded border transition-colors duration-state-change ${
                  wishlisted
                    ? "border-light-secondary bg-light-secondary text-light-on-secondary"
                    : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-secondary hover:border-light-secondary"
                }`}
              >
                <Heart
                  className="w-4 h-4"
                  fill={wishlisted ? "currentColor" : "none"}
                  aria-hidden="true"
                />
              </button>
            </div>

            <Link
              href={`/products/${product.slug}`}
              className="w-full inline-flex items-center justify-center px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
