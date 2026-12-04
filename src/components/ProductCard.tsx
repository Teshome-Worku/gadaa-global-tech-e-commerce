"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { type Product, formatEtb } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
  compactMobile?: boolean;
}

const CONTAIN_IMAGE_IDS = new Set([
  "ggt-sm-02", // iPhone 15 Pro PNG cutout
  "ggt-tb-01", // Galaxy Tab S9 PNG cutout
  "ggt-cm-01", // Sony Alpha 7R IV white studio
  "ggt-pr-02", // HP LaserJet PNG cutout
]);

export function ProductCard({
  product,
  compactMobile = false,
}: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const isCutout = CONTAIN_IMAGE_IDS.has(product.id);

  return (
    <article className="h-full flex flex-col justify-between rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 sm:p-4 hover:border-light-secondary hover:shadow-card transition-all duration-state-change ease-state-change">
      <div className="flex flex-col gap-2.5 sm:gap-3">
        {/* Product Image Container */}
        <div
          className={`relative w-full ${
            compactMobile ? "aspect-square sm:aspect-[4/3]" : "aspect-[4/3]"
          } rounded-sm ${
            isCutout ? "bg-light-surface-container-lowest" : "bg-light-surface-container-low"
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
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 32vw, 24vw"
              className={
                isCutout
                  ? "object-contain p-2.5"
                  : "object-cover object-center hover:scale-[1.02] transition-transform duration-surface-enter"
              }
            />
          </Link>

          {/* Wishlist Toggle */}
          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.shortName)}
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={wishlisted}
            className={`absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors duration-state-change ${
              wishlisted
                ? "border-light-secondary bg-light-secondary text-light-on-secondary"
                : "border-light-outline-variant bg-light-surface-container-lowest/95 text-light-on-surface-variant hover:text-light-secondary hover:border-light-secondary"
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={wishlisted ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Brand + Status Badge */}
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <span className="font-label text-label-sm sm:text-label-md text-light-secondary uppercase tracking-wide">
            {product.brand}
          </span>
          <span
            role="status"
            className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${
              product.status === "In Stock"
                ? "bg-success-container text-on-success-container"
                : "bg-warning-container text-on-warning-container"
            }`}
          >
            {product.status === "In Stock" ? "In Stock" : "On Request"}
          </span>
        </div>

        {/* Product Title & Specs */}
        <div className="flex flex-col gap-1">
          <h3 className="font-headline text-title-sm sm:text-title-md text-light-on-surface leading-snug">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-light-secondary transition-colors duration-state-change"
            >
              <span className="sm:hidden">{product.shortName}</span>
              <span className="hidden sm:inline">{product.name}</span>
            </Link>
          </h3>
          <p className="hidden sm:block font-body text-body-sm text-light-on-surface-variant line-clamp-1">
            {product.specs}
          </p>
        </div>
      </div>

      {/* Price & Actions Footer */}
      <footer className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-light-surface-container flex flex-col gap-2.5 sm:gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-mono-md sm:text-title-md text-light-primary tabular-nums">
            {formatEtb(product.priceEtb)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => addToCart(product.id, product.shortName)}
            className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
          >
            <span className="font-label text-label-sm sm:text-label-md">
              Add to Cart
            </span>
          </button>
          <Link
            href={`/products/${product.slug}`}
            className="hidden sm:inline-flex items-center justify-center px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low hover:border-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-md">Details</span>
          </Link>
        </div>
      </footer>
    </article>
  );
}
