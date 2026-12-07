"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  History,
  Package,
  Phone,
  RefreshCw,
  ShieldAlert,
  Store,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import type { AdminOrderDetailView } from "@/lib/services/admin/adminOrderService";
import { formatEtbExact } from "@/lib/money";
import {
  getAllowedNextOrderStatuses,
  getAllowedNextPaymentStatuses,
  getOrderStatusBadgeClasses,
  getPaymentStatusBadgeClasses,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type AdminOrderStatus,
  type AdminPaymentStatus,
} from "@/lib/orders/orderLifecycle";
import { STORE_INFO } from "@/lib/types/catalog";
import { StoreProductImage } from "@/components/StoreProductImage";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

interface AdminOrderDetailViewProps {
  initialOrder: AdminOrderDetailView;
}

export function AdminOrderDetailView({
  initialOrder,
}: AdminOrderDetailViewProps) {
  const router = useRouter();
  const [order, setOrder] = useState<AdminOrderDetailView>(initialOrder);

  const allowedNextStatuses = getAllowedNextOrderStatuses(
    order.status,
    order.fulfillmentMethod
  );
  const allowedNextPaymentStatuses = getAllowedNextPaymentStatuses(
    order.paymentStatus
  );

  const [selectedStatus, setSelectedStatus] = useState<string>(
    allowedNextStatuses[0] ?? ""
  );
  const [statusNote, setStatusNote] = useState("");
  const [notifyTelegram, setNotifyTelegram] = useState(true);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const [selectedPayment, setSelectedPayment] = useState<string>(
    allowedNextPaymentStatuses[0] ?? ""
  );
  const [paymentNote, setPaymentNote] = useState("");

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [retryingTelegram, setRetryingTelegram] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const syncAfterUpdate = (updatedOrder: AdminOrderDetailView) => {
    setOrder(updatedOrder);
    const nextAvail = getAllowedNextOrderStatuses(
      updatedOrder.status,
      updatedOrder.fulfillmentMethod
    );
    setSelectedStatus(nextAvail[0] ?? "");
    const nextPay = getAllowedNextPaymentStatuses(updatedOrder.paymentStatus);
    setSelectedPayment(nextPay[0] ?? "");
    router.refresh();
  };

  const submitStatusUpdate = async (targetStatus: string) => {
    if (!targetStatus || updatingStatus) return;
    setUpdatingStatus(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nextStatus: targetStatus,
          note: statusNote.trim(),
          notifyTelegram,
        }),
        cache: "no-store",
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
        order?: AdminOrderDetailView;
        telegramNotified?: boolean;
      } | null;

      if (!res.ok || !json?.order) {
        setFeedback({
          type: "error",
          message: json?.error ?? "Failed to update order status.",
        });
        return;
      }

      setConfirmCancelOpen(false);
      setStatusNote("");
      syncAfterUpdate(json.order);
      setFeedback({
        type: "success",
        message: `Order #${json.order.orderNumber} updated to ${
          ORDER_STATUS_LABELS[json.order.status as AdminOrderStatus]
        }${json.telegramNotified ? " (Telegram notified)" : ""}.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating order status.",
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleStatusSubmitClick = () => {
    if (!selectedStatus) return;
    if (selectedStatus === "CANCELLED") {
      setConfirmCancelOpen(true);
      return;
    }
    void submitStatusUpdate(selectedStatus);
  };

  const handlePaymentUpdate = async () => {
    if (!selectedPayment || updatingPayment) return;
    setUpdatingPayment(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/orders/${order.id}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentStatus: selectedPayment,
          note: paymentNote.trim(),
        }),
        cache: "no-store",
      });

      const json = (await res.json().catch(() => null)) as {
        error?: string;
        order?: AdminOrderDetailView;
      } | null;

      if (!res.ok || !json?.order) {
        setFeedback({
          type: "error",
          message: json?.error ?? "Failed to update payment status.",
        });
        return;
      }

      setPaymentNote("");
      syncAfterUpdate(json.order);
      setFeedback({
        type: "success",
        message: `Payment status updated to ${
          PAYMENT_STATUS_LABELS[json.order.paymentStatus as AdminPaymentStatus]
        }.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating payment status.",
      });
    } finally {
      setUpdatingPayment(false);
    }
  };

  const handleTelegramRetry = async () => {
    if (retryingTelegram || order.telegramNotificationStatus === "SENT") return;
    setRetryingTelegram(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/telegram`, {
        method: "POST",
        cache: "no-store",
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
        alreadySent?: boolean;
        result?: { ok: boolean; status: string; error?: string };
      } | null;

      if (!res.ok || !json?.result?.ok) {
        setFeedback({
          type: "error",
          message:
            json?.result?.error ??
            json?.error ??
            "Telegram notification could not be sent.",
        });
        return;
      }

      setOrder({ ...order, telegramNotificationStatus: "SENT" });
      router.refresh();
      setFeedback({
        type: "success",
        message: json.alreadySent
          ? "This order was already sent to Telegram."
          : "Order notification sent to Telegram.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while retrying Telegram notification.",
      });
    } finally {
      setRetryingTelegram(false);
    }
  };

  const isPickup = order.fulfillmentMethod === "STORE_PICKUP";

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
        <div className="flex flex-col gap-1.5">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:underline w-fit"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Orders</span>
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-mono text-headline-md text-light-primary font-semibold">
              #{order.orderNumber}
            </h1>
            <span
              className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${getOrderStatusBadgeClasses(
                order.status
              )}`}
            >
              {ORDER_STATUS_LABELS[order.status as AdminOrderStatus]}
            </span>
            <span
              className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${getPaymentStatusBadgeClasses(
                order.paymentStatus
              )}`}
            >
              Payment:{" "}
              {PAYMENT_STATUS_LABELS[order.paymentStatus as AdminPaymentStatus]}
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Placed{" "}
            {new Date(order.createdAt).toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            • Telegram alert:{" "}
            <strong className="font-medium text-light-on-surface">
              {order.telegramNotificationStatus}
            </strong>
          </p>
        </div>
      </div>

      {order.telegramNotificationStatus !== "SENT" && (
        <button
          type="button"
          onClick={() => void handleTelegramRetry()}
          disabled={retryingTelegram}
          className="inline-flex items-center gap-2 self-start rounded border border-light-outline-variant bg-white px-3.5 py-2 font-label text-label-md text-light-secondary hover:bg-light-surface-container disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${retryingTelegram ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {retryingTelegram ? "Retrying notification…" : "Retry Telegram notification"}
        </button>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded border px-4 py-3 flex items-center gap-2.5 ${
            feedback.type === "error"
              ? "border-light-error bg-light-error-container/50 text-light-on-error-container"
              : "border-success/40 bg-success-container text-on-success-container"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span className="font-body text-body-md">{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Items + Audit History */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Ordered Items */}
          <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-light-surface-container">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-light-secondary" aria-hidden="true" />
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Ordered Items ({order.items.length})
                </h2>
              </div>
              {order.inventoryReleasedAt && (
                <span className="inline-flex px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-[11px]">
                  Reserved Stock Released
                </span>
              )}
              {order.inventoryDeductedAt && (
                <span className="inline-flex px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px]">
                  Stock Deducted (Fulfilled)
                </span>
              )}
            </div>

            <ul className="divide-y divide-light-surface-container">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-start gap-3"
                >
                  <div className="relative w-14 h-14 rounded-sm border border-light-surface-container bg-light-surface-container-low overflow-hidden shrink-0">
                    <StoreProductImage
                      src={item.productImage ?? "/images/gadaa-logo.png"}
                      alt={item.productName}
                      imageFit="contain"
                      sizes="56px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-headline text-title-sm text-light-on-surface">
                      {item.productName}
                    </p>
                    <div className="flex items-center flex-wrap gap-2 text-body-sm text-light-on-surface-variant">
                      {item.productSku && (
                        <span className="font-mono text-mono-sm text-light-outline">
                          {item.productSku}
                        </span>
                      )}
                      {item.isOnRequest && (
                        <span className="inline-flex px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[11px]">
                          On Request
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {item.quantity} × {formatEtbExact(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md font-semibold text-light-primary tabular-nums shrink-0">
                    {formatEtbExact(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-1.5 text-body-md">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatEtbExact(order.subtotal)}
                </span>
              </div>
              {Number(order.discountTotal) > 0 && (
                <div className="flex justify-between text-on-success-container">
                  <span>Catalog Savings</span>
                  <span className="font-mono tabular-nums">
                    -{formatEtbExact(order.discountTotal)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">
                  {isPickup ? "Store Pickup" : "Delivery Fee"}
                </span>
                <span>
                  {isPickup
                    ? "Free"
                    : order.deliveryFeeConfirmed && order.deliveryFee !== null
                    ? formatEtbExact(order.deliveryFee)
                    : "Awaiting quote"}
                </span>
              </div>
              <div className="pt-2 border-t border-light-outline-variant flex justify-between items-baseline">
                <span className="font-headline text-title-md">Total</span>
                <span className="font-mono text-headline-sm font-semibold text-light-primary tabular-nums">
                  {formatEtbExact(order.total)}
                </span>
              </div>
            </div>
          </section>

          {/* Status History */}
          <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-3 border-b border-light-surface-container">
              <History className="w-5 h-5 text-light-secondary" aria-hidden="true" />
              <h2 className="font-headline text-title-md text-light-on-surface">
                Order Audit History
              </h2>
            </div>

            {order.statusHistory.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No status updates recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-light-surface-container">
                {order.statusHistory.map((h) => (
                  <li key={h.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-label text-label-md text-light-on-surface">
                        {h.paymentNote
                          ? h.paymentNote
                          : h.fromStatus
                          ? `${ORDER_STATUS_LABELS[h.fromStatus as AdminOrderStatus]} → ${ORDER_STATUS_LABELS[h.toStatus as AdminOrderStatus]}`
                          : ORDER_STATUS_LABELS[h.toStatus as AdminOrderStatus]}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {new Date(h.createdAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      By: <strong className="font-medium text-light-on-surface">{h.changedByName}</strong>
                      {h.note ? ` — "${h.note}"` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Linked Stock Movements */}
          {order.stockMovements.length > 0 && (
            <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4">
              <h2 className="font-headline text-title-md text-light-on-surface pb-3 border-b border-light-surface-container">
                Inventory Movements for This Order
              </h2>
              <ul className="divide-y divide-light-surface-container text-body-sm">
                {order.stockMovements.map((m) => (
                  <li key={m.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-label text-label-md text-light-on-surface">
                        {m.productName ?? "Product"} ({m.movementType})
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        Phys {m.previousQuantity}→{m.newQuantity} | Res{" "}
                        {m.previousReserved}→{m.newReserved}
                      </span>
                    </div>
                    <p className="text-light-on-surface-variant">
                      {m.reason} • {m.actorName}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Right: Customer Details + Status & Payment Controls */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          {/* Customer & Fulfillment Info */}
          <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3">
            <h2 className="font-headline text-title-md text-light-on-surface pb-2 border-b border-light-surface-container">
              Customer &amp; Fulfillment
            </h2>
            <dl className="flex flex-col gap-2.5 text-body-md">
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
                <dd className="font-mono text-mono-sm text-light-on-surface inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
                  <a href={`tel:${order.customerPhone}`} className="hover:underline">
                    {order.customerPhone}
                  </a>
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
                  Fulfillment
                </dt>
                <dd className="flex items-start gap-2 mt-0.5 text-light-on-surface">
                  {isPickup ? (
                    <Store className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Truck className="w-4 h-4 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span>
                    {isPickup
                      ? `Store Pickup — ${STORE_INFO.shortAddress}`
                      : `Delivery — ${order.deliveryAddress ?? "Address provided"}`}
                  </span>
                </dd>
              </div>
              {order.customerNote && (
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">
                    Customer Note
                  </dt>
                  <dd className="text-light-on-surface-variant break-words">
                    {order.customerNote}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Order Status Update */}
          <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 pb-2 border-b border-light-surface-container">
              <Clock className="w-4 h-4 text-light-secondary" aria-hidden="true" />
              <h2 className="font-headline text-title-md text-light-on-surface">
                Update Order Status
              </h2>
            </div>

            {allowedNextStatuses.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                This order is in a terminal state (
                <strong>{ORDER_STATUS_LABELS[order.status as AdminOrderStatus]}</strong>
                ) and cannot be transitioned further.
              </p>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="admin-next-status"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Next Status ({isPickup ? "Pickup flow" : "Delivery flow"})
                  </label>
                  <select
                    id="admin-next-status"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
                  >
                    {allowedNextStatuses.map((status) => (
                      <option key={status} value={status}>
                        {ORDER_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="admin-status-note"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Staff Note (Optional)
                  </label>
                  <textarea
                    id="admin-status-note"
                    rows={2}
                    maxLength={500}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Confirmation details, delivery fee agreed, or cancellation reason..."
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
                  />
                </div>

                <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyTelegram}
                    onChange={(e) => setNotifyTelegram(e.target.checked)}
                    className="accent-light-secondary w-4 h-4"
                  />
                  <span>Notify business Telegram chat of status change</span>
                </label>

                <button
                  type="button"
                  disabled={updatingStatus || !selectedStatus}
                  onClick={handleStatusSubmitClick}
                  className={`w-full h-10 px-4 rounded font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${
                    selectedStatus === "CANCELLED"
                      ? "bg-light-error text-light-on-error hover:opacity-95"
                      : "bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container"
                  }`}
                >
                  {updatingStatus ? (
                    <>
                      <CircularSpinner size="xs" label="Updating status" />
                      <span>Updating...</span>
                    </>
                  ) : selectedStatus === "CANCELLED" ? (
                    <span>Cancel Order &amp; Release Stock</span>
                  ) : (
                    <span>Apply Status Update</span>
                  )}
                </button>
              </>
            )}
          </section>

          {/* Payment Status Update */}
          <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 pb-2 border-b border-light-surface-container">
              <Wallet className="w-4 h-4 text-light-secondary" aria-hidden="true" />
              <h2 className="font-headline text-title-md text-light-on-surface">
                Payment Status ({order.paymentMethod === "PAY_LATER" ? "Pay Later" : order.paymentMethod})
              </h2>
            </div>

            {allowedNextPaymentStatuses.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Payment status is{" "}
                <strong>
                  {PAYMENT_STATUS_LABELS[order.paymentStatus as AdminPaymentStatus]}
                </strong>
                .
              </p>
            ) : (
              <>
                <select
                  aria-label="Update payment status"
                  value={selectedPayment}
                  onChange={(e) => setSelectedPayment(e.target.value)}
                  className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md text-light-on-surface"
                >
                  {allowedNextPaymentStatuses.map((ps) => (
                    <option key={ps} value={ps}>
                      {PAYMENT_STATUS_LABELS[ps]}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  maxLength={500}
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="Receipt / bank transfer reference (optional)"
                  className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
                />
                <button
                  type="button"
                  disabled={updatingPayment || !selectedPayment}
                  onClick={handlePaymentUpdate}
                  className="w-full h-10 px-4 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary font-label text-label-md inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {updatingPayment ? (
                    <>
                      <CircularSpinner size="xs" label="Updating payment" />
                      <span>Updating Payment...</span>
                    </>
                  ) : (
                    <span>Update Payment Status</span>
                  )}
                </button>
              </>
            )}
          </section>
        </aside>
      </div>

      {/* Cancel Confirmation Modal */}
      {confirmCancelOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-light-error">
                <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3
                  id="cancel-dialog-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  Confirm Order Cancellation
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmCancelOpen(false)}
                aria-label="Close cancellation dialog"
                className="p-1 text-light-on-surface-variant hover:text-light-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant">
              Cancelling order <strong className="font-mono text-light-on-surface">#{order.orderNumber}</strong>{" "}
              will mark the order as <strong>Cancelled</strong>, preserve the
              historical order record, and atomically release any reserved
              inventory back to available stock. This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => setConfirmCancelOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-md"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => void submitStatusUpdate("CANCELLED")}
                className="px-4 py-2 rounded bg-light-error text-light-on-error font-label text-label-md inline-flex items-center gap-2"
              >
                {updatingStatus && (
                  <CircularSpinner size="xs" label="Cancelling order" />
                )}
                <span>Confirm Cancel</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
