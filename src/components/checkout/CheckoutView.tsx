"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Home,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useResolvedStore } from "@/hooks/useResolvedStore";
import { formatEtbExact } from "@/lib/money";
import { STORE_INFO } from "@/lib/types/catalog";
import {
  CHECKOUT_ORDER_SCHEMA,
  formatDeliveryAddress,
  type FulfillmentMethodInput,
} from "@/lib/validation/checkout";
import { StoreProductImage } from "@/components/StoreProductImage";
import { CheckoutContentSkeleton } from "@/components/skeletons/StoreSkeletons";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

type FieldName =
  | "customerName"
  | "customerPhone"
  | "customerEmail"
  | "customerNote"
  | "deliveryCity"
  | "deliveryArea"
  | "deliveryDirections";

type FieldErrors = Partial<Record<FieldName, string>>;

function createIdempotencyKey(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `ggt_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `ggt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
}

export function CheckoutView() {
  const router = useRouter();
  const { consumeOrderedCartItems } = useStore();
  const {
    loading,
    refreshing,
    error: resolveError,
    data,
    notices,
    refresh,
  } = useResolvedStore({ includeCart: true, includeWishlist: false });

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [fulfillmentMethod, setFulfillmentMethod] =
    useState<FulfillmentMethodInput>("STORE_PICKUP");
  const [deliveryCity, setDeliveryCity] = useState("Addis Ababa");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [deliveryDirections, setDeliveryDirections] = useState("");

  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {}
  );
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [serverFieldErrors, setServerFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const submittingRef = useRef(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    createIdempotencyKey()
  );

  const validLines = useMemo(
    () =>
      data?.cartLines.filter((l) => l.isAvailableForCheckout && l.product) ??
      [],
    [data]
  );
  const unavailableCount = data?.summary.unavailableItemCount ?? 0;
  const summary = data?.summary;
  const isStaticFallback = data?.dataSource === "static-fallback";

  const cartSignature = useMemo(
    () =>
      validLines
        .map((line) => `${line.productId}:${line.quantity}`)
        .sort()
        .join("|"),
    [validLines]
  );

  const prevCartSignatureRef = useRef<string>("");
  useEffect(() => {
    if (
      prevCartSignatureRef.current &&
      prevCartSignatureRef.current !== cartSignature &&
      !submittingRef.current &&
      !redirecting
    ) {
      setIdempotencyKey(createIdempotencyKey());
    }
    prevCartSignatureRef.current = cartSignature;
  }, [cartSignature, redirecting]);

  const orderItemsPayload = useMemo(
    () =>
      validLines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
      })),
    [validLines]
  );

  const clientValidation = useMemo(() => {
    return CHECKOUT_ORDER_SCHEMA.safeParse({
      idempotencyKey,
      customerName,
      customerPhone,
      customerEmail,
      customerNote,
      fulfillmentMethod,
      deliveryCity,
      deliveryArea,
      deliveryDirections,
      paymentMethod: "PAY_LATER",
      items: orderItemsPayload,
    });
  }, [
    idempotencyKey,
    customerName,
    customerPhone,
    customerEmail,
    customerNote,
    fulfillmentMethod,
    deliveryCity,
    deliveryArea,
    deliveryDirections,
    orderItemsPayload,
  ]);

  const clientFieldErrors: FieldErrors = useMemo(() => {
    if (clientValidation.success) return {};
    const flat = clientValidation.error.flatten().fieldErrors;
    return {
      customerName: flat.customerName?.[0],
      customerPhone: flat.customerPhone?.[0],
      customerEmail: flat.customerEmail?.[0],
      customerNote: flat.customerNote?.[0],
      deliveryCity: flat.deliveryCity?.[0],
      deliveryArea: flat.deliveryArea?.[0],
      deliveryDirections: flat.deliveryDirections?.[0],
    };
  }, [clientValidation]);

  const getFieldError = (field: FieldName): string | undefined => {
    if (serverFieldErrors[field]) return serverFieldErrors[field];
    if (submitAttempted || touched[field]) {
      return clientFieldErrors[field];
    }
    return undefined;
  };

  const markTouched = (field: FieldName) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
    if (serverFieldErrors[field]) {
      setServerFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const formattedDeliveryPreview = useMemo(
    () =>
      formatDeliveryAddress({
        deliveryCity,
        deliveryArea,
        deliveryDirections,
      }),
    [deliveryCity, deliveryArea, deliveryDirections]
  );

  const handlePlaceOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || redirecting) return;

    setSubmitAttempted(true);
    setSubmitError(null);
    setServerFieldErrors({});

    if (!clientValidation.success) {
      const firstErrorField = Object.keys(clientFieldErrors).find(
        (key) => clientFieldErrors[key as FieldName]
      );
      if (firstErrorField) {
        document.getElementById(`checkout-${firstErrorField}`)?.focus();
      }
      return;
    }

    if (isStaticFallback) {
      setSubmitError(
        "Database connection is not active. Orders cannot be placed in static preview mode."
      );
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clientValidation.data),
        cache: "no-store",
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        code?: string;
        fieldErrors?: Record<string, string[] | undefined>;
        redirectUrl?: string;
        confirmationToken?: string;
        purchasedItems?: Array<{ productId: string; quantity: number }>;
      } | null;

      if (!response.ok || !payload?.redirectUrl) {
        if (response.status === 400 && payload?.fieldErrors) {
          const nextFieldErrors: FieldErrors = {};
          for (const key of [
            "customerName",
            "customerPhone",
            "customerEmail",
            "customerNote",
            "deliveryCity",
            "deliveryArea",
            "deliveryDirections",
          ] as FieldName[]) {
            const msg = payload.fieldErrors[key]?.[0];
            if (msg) nextFieldErrors[key] = msg;
          }
          setServerFieldErrors(nextFieldErrors);
        }

        // Only rotate idempotency key when server guarantees no order was created (400 / 409)
        if (response.status === 400 || response.status === 409) {
          setIdempotencyKey(createIdempotencyKey());
        }

        if (response.status === 409) {
          refresh();
        }

        setSubmitError(
          payload?.error ??
            "We could not complete your order. Your cart has been preserved — please review and try again."
        );
        return;
      }

      setRedirecting(true);
      consumeOrderedCartItems(payload.purchasedItems ?? orderItemsPayload);
      router.push(payload.redirectUrl);
    } catch {
      setSubmitError(
        "Network error while submitting your order. Your cart is safe — please check your connection and try again."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const nameError = getFieldError("customerName");
  const phoneError = getFieldError("customerPhone");
  const emailError = getFieldError("customerEmail");
  const noteError = getFieldError("customerNote");
  const cityError = getFieldError("deliveryCity");
  const areaError = getFieldError("deliveryArea");
  const directionsError = getFieldError("deliveryDirections");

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
        <ChevronRight
          className="w-3.5 h-3.5 text-light-outline"
          aria-hidden="true"
        />
        <Link
          href="/cart"
          className="hover:text-light-secondary transition-colors"
        >
          Shopping Cart
        </Link>
        <ChevronRight
          className="w-3.5 h-3.5 text-light-outline"
          aria-hidden="true"
        />
        <span className="font-label text-label-md text-light-on-surface">
          Checkout
        </span>
      </nav>

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
              Checkout
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-secondary">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Guest Checkout — No Account Required</span>
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Complete your contact and fulfillment details below. Prices and stock
            are verified live from our database.
          </p>
        </div>

        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary hover:text-light-secondary font-label text-label-md transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Cart</span>
        </Link>
      </div>

      {/* Live Store Verification Error */}
      {resolveError && (
        <div
          role="alert"
          className="rounded border border-light-error bg-light-error-container/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-light-on-error-container">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-body text-body-md">{resolveError}</span>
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

      {/* Stock Adjustment Notices */}
      {notices.length > 0 && (
        <div
          role="status"
          className="rounded border border-warning bg-warning-container/60 px-4 py-3 flex items-start gap-2.5 text-on-warning-container"
        >
          <AlertTriangle
            className="w-4 h-4 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1">
            <p className="font-label text-label-md">
              Cart updated based on current stock availability
            </p>
            <ul className="list-disc pl-4 font-body text-body-sm space-y-0.5">
              {notices.map((notice) => (
                <li key={notice}>{notice}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !redirecting && <CheckoutContentSkeleton />}

      {/* Redirecting Circular Loader */}
      {redirecting && (
        <section
          role="status"
          aria-live="polite"
          className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-10 md:p-14 flex flex-col items-center justify-center text-center gap-4"
        >
          <div className="w-12 h-12 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary">
            <CircularSpinner size="md" label="Loading order confirmation" />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Order Placed — Preparing Confirmation
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Taking you to your order confirmation details...
            </p>
          </div>
        </section>
      )}

      {/* Empty Cart / No Available Items Gate */}
      {!loading && !redirecting && (validLines.length === 0 || !summary) && (
        <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-8 md:p-12 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary">
            <ShoppingCart className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {unavailableCount > 0
                ? "No available items ready for checkout"
                : "Your shopping cart is empty"}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {unavailableCount > 0
                ? "The items in your cart are currently out of stock or unavailable. Review your cart or browse available products."
                : "Add products from our catalog to proceed with checkout."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-lg transition-colors"
            >
              <span>Browse Product Catalog</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            {unavailableCount > 0 && (
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary font-label text-label-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Review Cart</span>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Main Checkout Form + Order Summary */}
      {!loading && !redirecting && validLines.length > 0 && summary && (
        <form
          onSubmit={handlePlaceOrder}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column: Customer Info, Fulfillment, Payment, Review */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {isStaticFallback && (
              <div
                role="alert"
                className="rounded border border-light-error bg-light-error-container/50 p-4 flex items-start gap-3 text-light-on-error-container"
              >
                <AlertTriangle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-body-md">
                  <p className="font-label text-label-md">
                    Database Connection Required
                  </p>
                  <p>
                    PostgreSQL is currently not connected in this environment, so
                    live order placement is disabled.
                  </p>
                </div>
              </div>
            )}

            {unavailableCount > 0 && (
              <div
                role="status"
                className="rounded border border-warning bg-warning-container/60 p-4 flex items-start gap-2.5 text-on-warning-container"
              >
                <AlertTriangle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="font-body text-body-sm">
                  {unavailableCount} unavailable{" "}
                  {unavailableCount === 1 ? "item" : "items"} in your cart{" "}
                  {unavailableCount === 1 ? "is" : "are"} excluded from this
                  order and will remain in your cart.
                </p>
              </div>
            )}

            {/* 1. Customer Information */}
            <section
              aria-labelledby="checkout-customer-heading"
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-surface-container">
                <div>
                  <h2
                    id="checkout-customer-heading"
                    className="font-headline text-title-lg text-light-on-surface"
                  >
                    1. Customer Information
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    We will use these details to confirm your order and coordinate{" "}
                    {fulfillmentMethod === "STORE_PICKUP"
                      ? "showroom pickup."
                      : "delivery."}
                  </p>
                </div>
                <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                  * Required
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label
                    htmlFor="checkout-customerName"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Full Name <span className="text-light-error">*</span>
                  </label>
                  <input
                    id="checkout-customerName"
                    name="customerName"
                    type="text"
                    required
                    autoComplete="name"
                    maxLength={120}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    onBlur={() => markTouched("customerName")}
                    placeholder="e.g. Abebe Kebede"
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={
                      nameError ? "checkout-customerName-error" : undefined
                    }
                    className={`h-11 px-3.5 rounded border bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-secondary/30 ${
                      nameError
                        ? "border-light-error focus:border-light-error"
                        : "border-light-outline-variant focus:border-light-secondary"
                    }`}
                  />
                  {nameError && (
                    <p
                      id="checkout-customerName-error"
                      role="alert"
                      className="font-body text-body-sm text-light-error"
                    >
                      {nameError}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="checkout-customerPhone"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Phone Number <span className="text-light-error">*</span>
                  </label>
                  <input
                    id="checkout-customerPhone"
                    name="customerPhone"
                    type="tel"
                    required
                    autoComplete="tel"
                    maxLength={32}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    onBlur={() => markTouched("customerPhone")}
                    placeholder="09XX XXX XXX or +251 9XX XXX XXX"
                    aria-invalid={Boolean(phoneError)}
                    aria-describedby={
                      phoneError
                        ? "checkout-customerPhone-error"
                        : "checkout-customerPhone-hint"
                    }
                    className={`h-11 px-3.5 rounded border bg-light-surface-container-lowest font-mono text-mono-md text-light-on-surface placeholder:font-body placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-secondary/30 ${
                      phoneError
                        ? "border-light-error focus:border-light-error"
                        : "border-light-outline-variant focus:border-light-secondary"
                    }`}
                  />
                  {phoneError ? (
                    <p
                      id="checkout-customerPhone-error"
                      role="alert"
                      className="font-body text-body-sm text-light-error"
                    >
                      {phoneError}
                    </p>
                  ) : (
                    <p
                      id="checkout-customerPhone-hint"
                      className="font-body text-body-sm text-light-on-surface-variant"
                    >
                      Ethiopian numbers (09…, 07…, +251…) or international format.
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="checkout-customerEmail"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Email Address{" "}
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      (Optional)
                    </span>
                  </label>
                  <input
                    id="checkout-customerEmail"
                    name="customerEmail"
                    type="email"
                    autoComplete="email"
                    maxLength={160}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    onBlur={() => markTouched("customerEmail")}
                    placeholder="name@example.com"
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={
                      emailError ? "checkout-customerEmail-error" : undefined
                    }
                    className={`h-11 px-3.5 rounded border bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-secondary/30 ${
                      emailError
                        ? "border-light-error focus:border-light-error"
                        : "border-light-outline-variant focus:border-light-secondary"
                    }`}
                  />
                  {emailError && (
                    <p
                      id="checkout-customerEmail-error"
                      role="alert"
                      className="font-body text-body-sm text-light-error"
                    >
                      {emailError}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label
                    htmlFor="checkout-customerNote"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Additional Order Notes{" "}
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      (Optional)
                    </span>
                  </label>
                  <textarea
                    id="checkout-customerNote"
                    name="customerNote"
                    rows={2}
                    maxLength={600}
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    onBlur={() => markTouched("customerNote")}
                    placeholder="Preferred contact time, company/TIN invoice request, or accessory notes..."
                    aria-invalid={Boolean(noteError)}
                    aria-describedby={
                      noteError ? "checkout-customerNote-error" : undefined
                    }
                    className={`px-3.5 py-2.5 rounded border bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-secondary/30 ${
                      noteError
                        ? "border-light-error focus:border-light-error"
                        : "border-light-outline-variant focus:border-light-secondary"
                    }`}
                  />
                  {noteError && (
                    <p
                      id="checkout-customerNote-error"
                      role="alert"
                      className="font-body text-body-sm text-light-error"
                    >
                      {noteError}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* 2. Fulfillment Method */}
            <section
              aria-labelledby="checkout-fulfillment-heading"
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4"
            >
              <div className="pb-3 border-b border-light-surface-container">
                <h2
                  id="checkout-fulfillment-heading"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  2. Fulfillment Method
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Choose between inspecting and picking up at our Bole showroom
                  or requesting delivery.
                </p>
              </div>

              <div
                role="radiogroup"
                aria-labelledby="checkout-fulfillment-heading"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <label
                  className={`cursor-pointer rounded border p-4 flex flex-col gap-2 transition-colors ${
                    fulfillmentMethod === "STORE_PICKUP"
                      ? "border-light-secondary bg-light-surface-container-low ring-1 ring-light-secondary"
                      : "border-light-outline-variant hover:border-light-secondary/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-label text-label-lg text-light-on-surface">
                      <input
                        type="radio"
                        name="fulfillmentMethod"
                        value="STORE_PICKUP"
                        checked={fulfillmentMethod === "STORE_PICKUP"}
                        onChange={() => setFulfillmentMethod("STORE_PICKUP")}
                        className="accent-light-secondary w-4 h-4"
                      />
                      <Store
                        className="w-4 h-4 text-light-secondary"
                        aria-hidden="true"
                      />
                      <span>Store Pickup</span>
                    </span>
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px]">
                      Free
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant pl-6">
                    Inspect and collect your items in person at our Bole
                    showroom.
                  </p>
                </label>

                <label
                  className={`cursor-pointer rounded border p-4 flex flex-col gap-2 transition-colors ${
                    fulfillmentMethod === "DELIVERY"
                      ? "border-light-secondary bg-light-surface-container-low ring-1 ring-light-secondary"
                      : "border-light-outline-variant hover:border-light-secondary/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-label text-label-lg text-light-on-surface">
                      <input
                        type="radio"
                        name="fulfillmentMethod"
                        value="DELIVERY"
                        checked={fulfillmentMethod === "DELIVERY"}
                        onChange={() => setFulfillmentMethod("DELIVERY")}
                        className="accent-light-secondary w-4 h-4"
                      />
                      <Truck
                        className="w-4 h-4 text-light-secondary"
                        aria-hidden="true"
                      />
                      <span>Delivery</span>
                    </span>
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[11px]">
                      Fee Confirmed Later
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant pl-6">
                    Provide your delivery address; our team confirms the
                    delivery fee by phone.
                  </p>
                </label>
              </div>

              {fulfillmentMethod === "STORE_PICKUP" ? (
                <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-2">
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-0.5">
                      <p className="font-label text-label-md text-light-on-surface">
                        {STORE_INFO.name} — Bole Showroom
                      </p>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {STORE_INFO.address}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-light-outline-variant/60 text-body-sm text-light-on-surface-variant">
                    <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      <Phone
                        className="w-3.5 h-3.5 text-light-secondary"
                        aria-hidden="true"
                      />
                      <span>{STORE_INFO.phoneDisplay}</span>
                    </span>
                    <span>
                      Our sales desk will contact you when your order is ready
                      for pickup.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="checkout-deliveryCity"
                        className="font-label text-label-md text-light-on-surface"
                      >
                        City <span className="text-light-error">*</span>
                      </label>
                      <input
                        id="checkout-deliveryCity"
                        name="deliveryCity"
                        type="text"
                        required
                        maxLength={80}
                        value={deliveryCity}
                        onChange={(e) => setDeliveryCity(e.target.value)}
                        onBlur={() => markTouched("deliveryCity")}
                        placeholder="e.g. Addis Ababa"
                        aria-invalid={Boolean(cityError)}
                        aria-describedby={
                          cityError ? "checkout-deliveryCity-error" : undefined
                        }
                        className={`h-11 px-3.5 rounded border bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-secondary/30 ${
                          cityError
                            ? "border-light-error focus:border-light-error"
                            : "border-light-outline-variant focus:border-light-secondary"
                        }`}
                      />
                      {cityError && (
                        <p
                          id="checkout-deliveryCity-error"
                          role="alert"
                          className="font-body text-body-sm text-light-error"
                        >
                          {cityError}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="checkout-deliveryArea"
                        className="font-label text-label-md text-light-on-surface"
                      >
                        Sub-city / Area / Neighborhood{" "}
                        <span className="text-light-error">*</span>
                      </label>
                      <input
                        id="checkout-deliveryArea"
                        name="deliveryArea"
                        type="text"
                        required
                        maxLength={120}
                        value={deliveryArea}
                        onChange={(e) => setDeliveryArea(e.target.value)}
                        onBlur={() => markTouched("deliveryArea")}
                        placeholder="e.g. Bole, Kazanchis, CMC, Sarbet"
                        aria-invalid={Boolean(areaError)}
                        aria-describedby={
                          areaError ? "checkout-deliveryArea-error" : undefined
                        }
                        className={`h-11 px-3.5 rounded border bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-secondary/30 ${
                          areaError
                            ? "border-light-error focus:border-light-error"
                            : "border-light-outline-variant focus:border-light-secondary"
                        }`}
                      />
                      {areaError && (
                        <p
                          id="checkout-deliveryArea-error"
                          role="alert"
                          className="font-body text-body-sm text-light-error"
                        >
                          {areaError}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2 flex flex-col gap-1.5">
                      <label
                        htmlFor="checkout-deliveryDirections"
                        className="font-label text-label-md text-light-on-surface"
                      >
                        Street, Building, or Directions{" "}
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          (Optional)
                        </span>
                      </label>
                      <textarea
                        id="checkout-deliveryDirections"
                        name="deliveryDirections"
                        rows={2}
                        maxLength={300}
                        value={deliveryDirections}
                        onChange={(e) => setDeliveryDirections(e.target.value)}
                        onBlur={() => markTouched("deliveryDirections")}
                        placeholder="Building name, floor, nearby landmark, or gate instructions..."
                        aria-invalid={Boolean(directionsError)}
                        aria-describedby={
                          directionsError
                            ? "checkout-deliveryDirections-error"
                            : undefined
                        }
                        className={`px-3.5 py-2.5 rounded border bg-light-surface-container-lowest font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-secondary/30 ${
                          directionsError
                            ? "border-light-error focus:border-light-error"
                            : "border-light-outline-variant focus:border-light-secondary"
                        }`}
                      />
                      {directionsError && (
                        <p
                          id="checkout-deliveryDirections-error"
                          role="alert"
                          className="font-body text-body-sm text-light-error"
                        >
                          {directionsError}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-sm border border-warning/40 bg-warning-container/60 px-3.5 py-2.5 flex items-start gap-2 text-on-warning-container">
                    <Clock
                      className="w-4 h-4 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="font-body text-body-sm">
                      <strong>Delivery fee to be confirmed:</strong> No online
                      delivery charge is added here. The Gadaa team will confirm
                      the delivery fee and dispatch schedule with you by phone
                      before sending your order.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* 3. Payment Method */}
            <section
              aria-labelledby="checkout-payment-heading"
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4"
            >
              <div className="pb-3 border-b border-light-surface-container">
                <h2
                  id="checkout-payment-heading"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  3. Payment Method
                </h2>
              </div>

              <div className="rounded border border-light-secondary bg-light-surface-container-low ring-1 ring-light-secondary p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-sm bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Pay Later
                    </span>
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-[11px]">
                      Selected
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    No online payment is required today. Place your order now
                    and our team will contact you to confirm the order and
                    payment arrangements.
                  </p>
                </div>
              </div>
            </section>

            {/* 4. Final Order Review & Submission */}
            <section
              aria-labelledby="checkout-review-heading"
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4"
            >
              <div className="pb-3 border-b border-light-surface-container">
                <h2
                  id="checkout-review-heading"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  4. Review &amp; Place Order
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Verify your contact information, fulfillment details, and
                  order totals before submitting.
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-body-sm rounded border border-light-outline-variant bg-light-surface-container-low p-4">
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">
                    Customer Name
                  </dt>
                  <dd className="font-body text-body-md text-light-on-surface break-words">
                    {customerName.trim() || (
                      <span className="text-light-outline italic">
                        Not entered yet
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">
                    Phone Number
                  </dt>
                  <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums break-words">
                    {customerPhone.trim() || (
                      <span className="font-body text-light-outline italic">
                        Not entered yet
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">
                    Fulfillment Method
                  </dt>
                  <dd className="font-body text-body-md text-light-on-surface">
                    {fulfillmentMethod === "STORE_PICKUP"
                      ? `Store Pickup (${STORE_INFO.shortAddress})`
                      : "Delivery"}
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">
                    Payment Method
                  </dt>
                  <dd className="font-body text-body-md text-light-on-surface">
                    Pay Later (Unpaid until confirmed)
                  </dd>
                </div>
                {fulfillmentMethod === "DELIVERY" && (
                  <div className="sm:col-span-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      Delivery Address
                    </dt>
                    <dd className="font-body text-body-md text-light-on-surface break-words">
                      {formattedDeliveryPreview || (
                        <span className="text-light-outline italic">
                          Enter city and area above
                        </span>
                      )}
                    </dd>
                  </div>
                )}
                <div className="sm:col-span-2 pt-2 border-t border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Items:{" "}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface">
                      {summary.validItemCount}{" "}
                      {summary.validItemCount === 1 ? "product" : "products"} (
                      {summary.checkoutUnits}{" "}
                      {summary.checkoutUnits === 1 ? "unit" : "units"})
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-label text-label-sm text-light-on-surface-variant mr-2">
                      Total Payable:
                    </span>
                    <span className="font-mono text-title-md text-light-primary tabular-nums font-semibold">
                      {formatEtbExact(summary.subtotalEtb)}
                    </span>
                    {fulfillmentMethod === "DELIVERY" && (
                      <span className="block font-body text-body-sm text-on-warning-container">
                        + delivery fee to be confirmed
                      </span>
                    )}
                  </div>
                </div>
              </dl>

              {submitError && (
                <div
                  role="alert"
                  className="rounded border border-light-error bg-light-error-container/50 px-4 py-3 flex flex-wrap items-start justify-between gap-3 text-light-on-error-container"
                >
                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                    <AlertTriangle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-md">{submitError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={refresh}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-label-sm hover:border-light-secondary shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Refresh Cart</span>
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || isStaticFallback}
                className="w-full h-12 px-5 rounded bg-light-secondary hover:bg-light-secondary-container disabled:opacity-60 disabled:cursor-not-allowed text-light-on-secondary font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Placing Your Order...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Place Order</span>
                  </>
                )}
              </button>

              <p className="font-body text-body-sm text-light-on-surface-variant text-center">
                Your cart is only cleared after our database confirms your
                order number.
              </p>
            </section>
          </div>

          {/* Right Column: Sticky Order Summary */}
          <aside
            aria-label="Order Summary"
            className="lg:col-span-5 lg:sticky lg:top-[calc(var(--site-header-height)+16px)] rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-surface-container">
              <div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Order Summary
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {summary.checkoutUnits}{" "}
                  {summary.checkoutUnits === 1 ? "unit" : "units"} verified
                  against catalog
                </p>
              </div>
              <button
                type="button"
                onClick={refresh}
                disabled={refreshing}
                aria-label="Refresh prices and stock"
                className="inline-flex items-center gap-1 font-label text-label-sm text-light-secondary hover:underline disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
              </button>
            </div>

            <ul className="divide-y divide-light-surface-container max-h-[420px] overflow-y-auto pr-1">
              {validLines.map((line) => {
                const product = line.product!;
                const hasDiscount =
                  typeof product.originalPrice === "number" &&
                  product.originalPrice > product.price;

                return (
                  <li
                    key={line.productId}
                    className="py-3 first:pt-0 last:pb-0 flex items-start gap-3"
                  >
                    <div
                      className={`relative w-16 h-16 shrink-0 rounded-sm border border-light-surface-container overflow-hidden ${
                        product.imageFit === "contain"
                          ? "bg-light-surface-container-lowest"
                          : "bg-light-surface-container-low"
                      }`}
                    >
                      <StoreProductImage
                        src={product.image}
                        alt={product.imageAlt}
                        imageFit={product.imageFit}
                        sizes="64px"
                      />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <p className="font-headline text-title-sm text-light-on-surface leading-snug line-clamp-2">
                        {product.name}
                      </p>
                      <div className="flex items-center flex-wrap gap-2 text-body-sm text-light-on-surface-variant">
                        {product.sku && (
                          <span className="font-mono text-mono-sm text-light-outline">
                            {product.sku}
                          </span>
                        )}
                        {product.availability === "Available on Request" && (
                          <span className="inline-flex px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[10px] leading-none">
                            On Request
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline flex-wrap gap-1.5 pt-0.5">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {line.quantity} × {formatEtbExact(product.price)}
                        </span>
                        {hasDiscount && (
                          <span className="font-mono text-[11px] text-light-outline line-through tabular-nums">
                            {formatEtbExact(product.originalPrice!)}
                          </span>
                        )}
                      </div>
                      {line.lineSavings > 0 && (
                        <span className="font-body text-[12px] text-on-success-container">
                          Save {formatEtbExact(line.lineSavings)}
                        </span>
                      )}
                    </div>

                    <span className="font-mono text-mono-md text-light-primary tabular-nums font-semibold shrink-0">
                      {formatEtbExact(line.lineSubtotal)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2.5 text-body-md">
              <div className="flex items-center justify-between gap-2">
                <span className="text-light-on-surface-variant">
                  Cart Subtotal
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatEtbExact(summary.subtotalEtb)}
                </span>
              </div>

              {summary.savingsEtb > 0 && (
                <div className="flex items-center justify-between gap-2 text-on-success-container">
                  <span>Catalog Discount</span>
                  <span className="font-mono text-mono-md tabular-nums">
                    -{formatEtbExact(summary.savingsEtb)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <span className="text-light-on-surface-variant">
                  {fulfillmentMethod === "STORE_PICKUP"
                    ? "Store Pickup (Bole)"
                    : "Delivery Fee"}
                </span>
                {fulfillmentMethod === "STORE_PICKUP" ? (
                  <span className="font-label text-label-md text-light-primary">
                    Free
                  </span>
                ) : (
                  <span className="font-label text-label-sm text-on-warning-container bg-warning-container/70 px-2 py-0.5 rounded-full">
                    To be confirmed
                  </span>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-title-md text-light-on-surface">
                  {fulfillmentMethod === "STORE_PICKUP"
                    ? "Order Total"
                    : "Items Total"}
                </span>
                <span className="font-mono text-headline-sm text-light-primary tabular-nums font-semibold">
                  {formatEtbExact(summary.subtotalEtb)}
                </span>
              </div>
              {fulfillmentMethod === "DELIVERY" && (
                <p className="font-body text-body-sm text-on-warning-container">
                  Excludes delivery fee — final payable total will be confirmed
                  by the Gadaa team based on your location.
                </p>
              )}
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
