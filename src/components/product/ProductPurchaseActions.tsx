"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingCart,
  Zap,
} from "lucide-react";
import {
  getMaxOrderQuantity,
  type CatalogProduct,
  STORE_INFO,
  formatEtb,
} from "@/lib/types/catalog";
import { multiplyPriceEtb } from "@/lib/money";
import { useStore } from "@/context/StoreContext";
import { QuantitySelector } from "./QuantitySelector";

interface ProductPurchaseActionsProps {
  product: CatalogProduct;
}

export function ProductPurchaseActions({
  product,
}: ProductPurchaseActionsProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, getCartItemQuantity } =
    useStore();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);

  const maxOrderQuantity = getMaxOrderQuantity(product);
  const isOutOfStock = maxOrderQuantity <= 0;
  const inCartQty = getCartItemQuantity(product.id);
  const remainingAddable = Math.max(0, maxOrderQuantity - inCartQty);
  const selectorMax = Math.max(1, maxOrderQuantity);
  const wishlisted = isWishlisted(product.id);

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
    setBuyingNow(false);
  }, [product.id]);

  useEffect(() => {
    if (quantity > selectorMax) {
      setQuantity(selectorMax);
    }
  }, [quantity, selectorMax]);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const res = addToCart(product.id, product.shortName, quantity, {
      maxQuantity: maxOrderQuantity,
      availability: product.availability,
    });
    if (res.ok) {
      setJustAdded(true);
    }
  };

  const handleBuyNow = () => {
    if (isOutOfStock || buyingNow) return;
    setBuyingNow(true);
    if (inCartQty === 0) {
      addToCart(product.id, product.shortName, quantity, {
        maxQuantity: maxOrderQuantity,
        availability: product.availability,
        silent: true,
      });
    } else if (remainingAddable > 0) {
      addToCart(product.id, product.shortName, Math.min(quantity, remainingAddable), {
        maxQuantity: maxOrderQuantity,
        availability: product.availability,
        silent: true,
      });
    }
    router.push("/cart");
  };

  const waMessage = encodeURIComponent(
    `Hello Gadaa Global Technologies, I'd like to inquire about ${product.name} (SKU: ${product.sku}), Quantity: ${quantity}, Listed Price: ${formatEtb(product.price)}. Please confirm stock availability.`
  );
  const whatsappUrl = `https://wa.me/251900011333?text=${waMessage}`;

  return (
    <div className="flex flex-col gap-4">
      {/* Quantity Selector & Line Total */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Quantity
          </span>
          <QuantitySelector
            quantity={quantity}
            onChange={setQuantity}
            disabled={isOutOfStock}
            min={1}
            max={selectorMax}
          />
        </div>

        {!isOutOfStock && quantity > 1 && (
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Subtotal:{" "}
            <strong className="text-light-on-surface font-semibold">
              {formatEtb(multiplyPriceEtb(product.price, quantity))}
            </strong>
          </p>
        )}

        {!isOutOfStock && (
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {product.availability === "Available on Request"
              ? `Up to ${maxOrderQuantity} units per request`
              : `${maxOrderQuantity} available`}
            {inCartQty > 0 ? ` • ${inCartQty} in cart` : ""}
          </p>
        )}
      </div>

      {/* Primary Action Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`sm:col-span-5 h-11 px-4 rounded font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-state-change ${
            isOutOfStock
              ? "bg-light-surface-container text-light-outline cursor-not-allowed border border-light-outline-variant"
              : justAdded
              ? "bg-success text-on-success"
              : "bg-light-secondary hover:bg-light-secondary-container text-light-on-secondary"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isOutOfStock ? "Out of Stock" : "Add to Cart"}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={isOutOfStock || buyingNow}
          className="sm:col-span-4 h-11 px-4 rounded bg-light-primary hover:bg-light-primary-container disabled:bg-light-surface-container disabled:text-light-outline disabled:border disabled:border-light-outline-variant disabled:cursor-not-allowed text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-state-change"
        >
          {buyingNow ? (
            <>
              <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
              <span>Opening Cart...</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Buy Now</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.shortName)}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Remove ${product.shortName} from wishlist`
              : `Add ${product.shortName} to wishlist`
          }
          className={`sm:col-span-3 h-11 px-3 rounded border font-label text-label-lg inline-flex items-center justify-center gap-1.5 transition-colors duration-state-change ${
            wishlisted
              ? "border-light-error bg-light-error-container/50 text-light-error"
              : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary hover:text-light-secondary"
          }`}
        >
          <Heart
            className="w-4 h-4 shrink-0"
            fill={wishlisted ? "currentColor" : "none"}
            aria-hidden="true"
          />
          <span>{wishlisted ? "Saved" : "Save"}</span>
        </button>
      </div>

      {/* WhatsApp Product Inquiry CTA */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full h-11 px-4 rounded bg-whatsapp hover:opacity-95 text-on-whatsapp font-label text-label-lg inline-flex items-center justify-center gap-2 transition-opacity duration-state-change"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Inquire on WhatsApp</span>
      </a>

      {/* Showroom & Confirmation Card */}
      <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3.5 flex flex-col gap-2">
        <div className="flex items-start gap-2 text-body-sm text-light-on-surface">
          <MapPin
            className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <p className="font-label text-label-md text-light-on-surface">
              Bole Showroom Pickup &amp; Inspection
            </p>
            <p className="text-light-on-surface-variant">{STORE_INFO.address}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60 text-body-sm">
          <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm tabular-nums text-light-on-surface">
            <Phone
              className="w-3.5 h-3.5 text-light-secondary shrink-0"
              aria-hidden="true"
            />
            <span>{STORE_INFO.phoneDisplay}</span>
          </span>
          <span className="text-light-on-surface-variant text-xs">
            Confirm live stock &amp; ETB pricing at Bole showroom
          </span>
        </div>
      </div>
    </div>
  );
}
