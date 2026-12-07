import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Home,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import { formatEtbExact } from "@/lib/money";
import type { PublicOrderConfirmation } from "@/lib/db/repositories/orderRepository";
import { STORE_INFO } from "@/lib/types/catalog";
import { StoreProductImage } from "@/components/StoreProductImage";

interface OrderConfirmationViewProps {
  order: PublicOrderConfirmation;
}

function formatOrderStatusLabel(status: PublicOrderConfirmation["status"]): string {
  switch (status) {
    case "PENDING_CONFIRMATION":
      return "Pending Confirmation";
    case "CONFIRMED":
      return "Confirmed";
    case "PROCESSING":
      return "Processing";
    case "READY_FOR_PICKUP":
      return "Ready for Pickup";
    case "OUT_FOR_DELIVERY":
      return "Out for Delivery";
    case "CANCELLED":
      return "Cancelled";
    case "COMPLETED":
      return "Completed";
  }
}

function formatPaymentStatusLabel(
  status: PublicOrderConfirmation["paymentStatus"]
): string {
  switch (status) {
    case "UNPAID":
      return "Unpaid";
    case "PENDING":
      return "Pending";
    case "PAID":
      return "Paid";
    case "FAILED":
      return "Failed";
    case "REFUNDED":
      return "Refunded";
  }
}

export function OrderConfirmationView({ order }: OrderConfirmationViewProps) {
  const isPickup = order.fulfillmentMethod === "STORE_PICKUP";
  const hasDiscount = Number(order.discountTotal) > 0;
  const placedAt = new Date(order.createdAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const waHref = `https://wa.me/251900011333?text=${encodeURIComponent(
    `Hello Gadaa Global Technologies, I just placed order #${order.orderNumber} (${order.customerName}) and would like to coordinate confirmation.`
  )}`;

  return (
    <div className="max-w-[1160px] mx-auto w-full px-4 md:px-6 py-5 md:py-8 flex flex-col gap-6">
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
        <ChevronRight
          className="w-3.5 h-3.5 text-light-outline"
          aria-hidden="true"
        />
        <span className="font-label text-label-md text-light-on-surface">
          Order Confirmation
        </span>
      </nav>

      {/* Success Banner */}
      <section className="rounded border border-success/40 bg-light-surface-container-lowest p-6 md:p-8 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-success-container uppercase tracking-wide">
                Order Received
              </span>
              <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
                Thank you, {order.customerName}!
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
                Your order has been recorded and sent to the{" "}
                <strong className="font-medium text-light-on-surface">
                  Gadaa Global Technologies
                </strong>{" "}
                team. Our staff will contact you shortly on{" "}
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {order.customerPhone}
                </span>{" "}
                to confirm your order{isPickup ? " and pickup readiness" : ", delivery fee, and dispatch"}.
              </p>
            </div>
          </div>

          <div className="rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-3 flex flex-col gap-0.5 shrink-0">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Order Number
            </span>
            <span className="font-mono text-headline-sm text-light-primary font-semibold tabular-nums">
              #{order.orderNumber}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {placedAt}
            </span>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-light-surface-container">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Order Status: {formatOrderStatusLabel(order.status)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface font-label text-label-sm">
            <Wallet className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
            <span>
              Payment Status: {formatPaymentStatusLabel(order.paymentStatus)} (
              {order.paymentMethod === "PAY_LATER"
                ? "Pay Later"
                : order.paymentMethod}
              )
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-label-sm">
            {isPickup ? (
              <Store className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
            ) : (
              <Truck className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
            )}
            <span>
              Fulfillment: {isPickup ? "Store Pickup" : "Delivery"}
            </span>
          </span>
        </div>
      </section>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Ordered Items */}
        <section
          aria-labelledby="ordered-items-heading"
          className="lg:col-span-7 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-surface-container">
            <div className="flex items-center gap-2">
              <PackageCheck
                className="w-5 h-5 text-light-secondary"
                aria-hidden="true"
              />
              <h2
                id="ordered-items-heading"
                className="font-headline text-title-lg text-light-on-surface"
              >
                Ordered Products ({order.items.length})
              </h2>
            </div>
          </div>

          <ul className="divide-y divide-light-surface-container">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3.5"
              >
                <div className="relative w-16 h-16 shrink-0 rounded-sm border border-light-surface-container bg-light-surface-container-low overflow-hidden">
                  <StoreProductImage
                    src={item.productImage ?? "/images/gadaa-logo.png"}
                    alt={item.productName}
                    imageFit="contain"
                    sizes="64px"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <p className="font-headline text-title-sm text-light-on-surface leading-snug">
                    {item.productSlug ? (
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="hover:text-light-secondary transition-colors"
                      >
                        {item.productName}
                      </Link>
                    ) : (
                      item.productName
                    )}
                  </p>
                  <div className="flex items-center flex-wrap gap-2 text-body-sm text-light-on-surface-variant">
                    {item.productSku && (
                      <span className="font-mono text-mono-sm text-light-outline">
                        {item.productSku}
                      </span>
                    )}
                    {item.isOnRequest && (
                      <span className="inline-flex px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[11px] leading-4">
                        Available on Request
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {item.quantity} × {formatEtbExact(item.unitPrice)}
                  </p>
                </div>

                <span className="font-mono text-mono-md text-light-primary tabular-nums font-semibold shrink-0">
                  {formatEtbExact(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          {/* Order Totals */}
          <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2 text-body-md">
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant">Subtotal</span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {formatEtbExact(order.subtotal)}
              </span>
            </div>

            {hasDiscount && (
              <div className="flex items-center justify-between gap-2 text-on-success-container">
                <span>Catalog Savings</span>
                <span className="font-mono text-mono-md tabular-nums">
                  -{formatEtbExact(order.discountTotal)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant">
                {isPickup ? "Store Pickup" : "Delivery Fee"}
              </span>
              {isPickup ? (
                <span className="font-label text-label-md text-light-primary">
                  Free
                </span>
              ) : order.deliveryFeeConfirmed && order.deliveryFee !== null ? (
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatEtbExact(order.deliveryFee)}
                </span>
              ) : (
                <span className="font-label text-label-sm text-on-warning-container bg-warning-container/70 px-2 py-0.5 rounded-full">
                  Quoted separately
                </span>
              )}
            </div>

            <div className="pt-3 border-t border-light-outline-variant flex items-baseline justify-between gap-2">
              <span className="font-headline text-title-md text-light-on-surface">
                {isPickup || order.deliveryFeeConfirmed
                  ? "Order Total"
                  : "Items Total"}
              </span>
              <span className="font-mono text-headline-sm text-light-primary tabular-nums font-semibold">
                {formatEtbExact(order.total)}
              </span>
            </div>

            {!isPickup && !order.deliveryFeeConfirmed && (
              <p className="font-body text-body-sm text-on-warning-container">
                Delivery fee will be confirmed by the Gadaa team when we contact
                you.
              </p>
            )}
          </div>
        </section>

        {/* Right: Customer, Fulfillment & Next Steps */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4">
            <h2 className="font-headline text-title-lg text-light-on-surface pb-3 border-b border-light-surface-container">
              Customer &amp; Fulfillment Details
            </h2>

            <dl className="flex flex-col gap-3 text-body-md">
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Customer Name
                </dt>
                <dd className="text-light-on-surface break-words">
                  {order.customerName}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Phone Number
                </dt>
                <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {order.customerPhone}
                </dd>
              </div>
              {order.customerEmail && (
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">
                    Email
                  </dt>
                  <dd className="text-light-on-surface break-all">
                    {order.customerEmail}
                  </dd>
                </div>
              )}
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Fulfillment Method
                </dt>
                <dd className="text-light-on-surface flex items-start gap-2 mt-0.5">
                  <MapPin
                    className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  {isPickup ? (
                    <span>
                      <strong>Store Pickup</strong> — {STORE_INFO.address}
                    </span>
                  ) : (
                    <span>
                      <strong>Delivery</strong> —{" "}
                      {order.deliveryAddress ?? "Address provided"}
                    </span>
                  )}
                </dd>
              </div>
              {order.customerNote && (
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">
                    Order Notes
                  </dt>
                  <dd className="text-light-on-surface-variant break-words">
                    {order.customerNote}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <section className="rounded border border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col gap-3">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Need Immediate Assistance?
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Reference order{" "}
              <strong className="font-mono text-light-on-surface">
                #{order.orderNumber}
              </strong>{" "}
              when calling or messaging our Bole sales desk.
            </p>
            <div className="flex items-center gap-2 font-mono text-mono-sm text-light-on-surface tabular-nums">
              <Phone
                className="w-4 h-4 text-light-secondary shrink-0"
                aria-hidden="true"
              />
              <span>{STORE_INFO.phoneDisplay}</span>
            </div>
            <div className="flex flex-col gap-2.5 pt-1">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 px-4 rounded bg-whatsapp hover:opacity-95 text-on-whatsapp font-label text-label-md inline-flex items-center justify-center gap-2 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Message Sales Desk on WhatsApp</span>
              </a>

              <Link
                href="/products"
                className="w-full h-11 px-4 rounded bg-light-secondary hover:bg-light-secondary-container text-light-on-secondary font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
