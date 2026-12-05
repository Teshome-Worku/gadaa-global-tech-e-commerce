import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  Package,
  PackageX,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { requireAdminPageSession } from "@/lib/auth/adminAuth";
import { getAdminDashboardMetrics } from "@/lib/services/admin/adminDashboardService";
import { formatEtbExact } from "@/lib/money";
import {
  getOrderStatusBadgeClasses,
  getPaymentStatusBadgeClasses,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type AdminOrderStatus,
  type AdminPaymentStatus,
} from "@/lib/orders/orderLifecycle";
import { StoreProductImage } from "@/components/StoreProductImage";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [session, metrics, sp] = await Promise.all([
    requireAdminPageSession(),
    getAdminDashboardMetrics(),
    searchParams,
  ]);

  const orderKpis = [
    {
      label: "Total Orders",
      value: metrics.orders.total,
      href: "/admin/orders",
      icon: Package,
      accent: "text-light-primary",
    },
    {
      label: "Pending Confirmation",
      value: metrics.orders.pendingConfirmation,
      href: "/admin/orders?status=PENDING_CONFIRMATION",
      icon: Clock,
      accent: "text-on-warning-container",
    },
    {
      label: "Confirmed",
      value: metrics.orders.confirmed,
      href: "/admin/orders?status=CONFIRMED",
      icon: CheckCircle2,
      accent: "text-light-secondary",
    },
    {
      label: "Processing",
      value: metrics.orders.processing,
      href: "/admin/orders?status=PROCESSING",
      icon: RefreshCw,
      accent: "text-light-secondary",
    },
    {
      label: "Ready / Out for Delivery",
      value: metrics.orders.readyOrOutForDelivery,
      href: "/admin/orders",
      icon: Package,
      accent: "text-light-secondary",
    },
    {
      label: "Completed",
      value: metrics.orders.completed,
      href: "/admin/orders?status=COMPLETED",
      icon: CheckCircle2,
      accent: "text-on-success-container",
    },
    {
      label: "Cancelled",
      value: metrics.orders.cancelled,
      href: "/admin/orders?status=CANCELLED",
      icon: XCircle,
      accent: "text-light-error",
    },
  ];

  const inventoryKpis = [
    {
      label: "Total Products",
      value: metrics.inventory.totalProducts,
      href: "/admin/inventory",
      icon: Boxes,
      accent: "text-light-primary",
    },
    {
      label: "Low Stock Alerts",
      value: metrics.inventory.lowStockProducts,
      href: "/admin/inventory?stockStatus=LOW_STOCK",
      icon: AlertTriangle,
      accent: "text-on-warning-container",
    },
    {
      label: "Out of Stock",
      value: metrics.inventory.outOfStockProducts,
      href: "/admin/inventory?stockStatus=OUT_OF_STOCK",
      icon: PackageX,
      accent: "text-light-error",
    },
    {
      label: "Available on Request",
      value: metrics.inventory.onRequestProducts,
      href: "/admin/inventory?stockStatus=ON_REQUEST",
      icon: Clock,
      accent: "text-light-secondary",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-light-outline-variant">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Operations Overview
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Signed in as{" "}
            <strong className="font-medium text-light-on-surface">
              {session.user.name}
            </strong>{" "}
            ({session.user.role}). Live metrics from PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-md transition-colors"
          >
            <span>Manage Orders</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/admin/inventory"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary font-label text-label-md transition-colors"
          >
            <span>Inventory</span>
          </Link>
        </div>
      </div>

      {sp.error === "forbidden" && (
        <div
          role="alert"
          className="rounded border border-light-error bg-light-error-container/50 px-4 py-3 flex items-center gap-2.5 text-light-on-error-container"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-body text-body-md">
            Administrator privileges are required to access that section.
          </span>
        </div>
      )}

      {/* Order Status KPIs */}
      <section aria-labelledby="order-metrics-heading" className="flex flex-col gap-3">
        <h2
          id="order-metrics-heading"
          className="font-headline text-title-md text-light-on-surface"
        >
          Order Pipeline
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
          {orderKpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                href={kpi.href}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 hover:border-light-secondary transition-colors flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {kpi.label}
                  </span>
                  <Icon className={`w-4 h-4 shrink-0 ${kpi.accent}`} aria-hidden="true" />
                </div>
                <span className="font-mono text-headline-sm text-light-primary font-semibold tabular-nums">
                  {kpi.value}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Inventory KPIs */}
      <section aria-labelledby="inventory-metrics-heading" className="flex flex-col gap-3">
        <h2
          id="inventory-metrics-heading"
          className="font-headline text-title-md text-light-on-surface"
        >
          Inventory Health
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {inventoryKpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                href={kpi.href}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 hover:border-light-secondary transition-colors flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {kpi.label}
                  </span>
                  <Icon className={`w-4 h-4 shrink-0 ${kpi.accent}`} aria-hidden="true" />
                </div>
                <span className="font-mono text-headline-sm text-light-primary font-semibold tabular-nums">
                  {kpi.value}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Orders + Attention Inventory */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section
          aria-labelledby="recent-orders-heading"
          className="xl:col-span-7 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-surface-container">
            <h2
              id="recent-orders-heading"
              className="font-headline text-title-md text-light-on-surface"
            >
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="font-label text-label-sm text-light-secondary hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {metrics.recentOrders.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant py-6 text-center">
              No orders have been placed yet.
            </p>
          ) : (
            <div className="divide-y divide-light-surface-container">
              {metrics.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-light-surface-container-low/60 -mx-2 px-2 rounded transition-colors"
                >
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-mono-md font-semibold text-light-primary">
                        #{order.orderNumber}
                      </span>
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${getOrderStatusBadgeClasses(
                          order.status
                        )}`}
                      >
                        {ORDER_STATUS_LABELS[order.status as AdminOrderStatus]}
                      </span>
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${getPaymentStatusBadgeClasses(
                          order.paymentStatus as AdminPaymentStatus
                        )}`}
                      >
                        {PAYMENT_STATUS_LABELS[order.paymentStatus as AdminPaymentStatus]}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {order.customerName} • {order.customerPhone} •{" "}
                      {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-baseline sm:items-end justify-between shrink-0">
                    <span className="font-mono text-mono-md font-semibold text-light-primary tabular-nums">
                      {formatEtbExact(order.total)}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section
          aria-labelledby="attention-inventory-heading"
          className="xl:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-surface-container">
            <h2
              id="attention-inventory-heading"
              className="font-headline text-title-md text-light-on-surface"
            >
              Low &amp; Out-of-Stock Products
            </h2>
            <Link
              href="/admin/inventory"
              className="font-label text-label-sm text-light-secondary hover:underline inline-flex items-center gap-1"
            >
              <span>Manage stock</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {metrics.attentionProducts.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant py-6 text-center">
              All stocked products are currently above their low-stock thresholds.
            </p>
          ) : (
            <ul className="divide-y divide-light-surface-container">
              {metrics.attentionProducts.map((prod) => (
                <li
                  key={prod.productId}
                  className="py-3 first:pt-0 last:pb-0 flex items-center gap-3"
                >
                  <div className="relative w-12 h-12 rounded-sm border border-light-surface-container bg-light-surface-container-low overflow-hidden shrink-0">
                    <StoreProductImage
                      src={prod.imageUrl}
                      alt={prod.name}
                      imageFit="contain"
                      sizes="48px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-headline text-title-sm text-light-on-surface truncate">
                      {prod.name}
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                      {prod.sku} • {prod.categoryName}
                    </p>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${
                        prod.stockStatus === "OUT_OF_STOCK"
                          ? "bg-light-error-container text-light-on-error-container"
                          : "bg-warning-container text-on-warning-container"
                      }`}
                    >
                      {prod.stockStatus === "OUT_OF_STOCK"
                        ? "Out of Stock"
                        : `${prod.availableQuantity} left`}
                    </span>
                    <span className="font-body text-[11px] text-light-on-surface-variant mt-0.5">
                      Min {prod.lowStockThreshold}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
