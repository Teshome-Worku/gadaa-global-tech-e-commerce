"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import type { AdminOrdersListResult } from "@/lib/services/admin/adminOrderService";
import { formatEtbExact } from "@/lib/money";
import {
  getOrderStatusBadgeClasses,
  getPaymentStatusBadgeClasses,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type AdminOrderStatus,
  type AdminPaymentStatus,
} from "@/lib/orders/orderLifecycle";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

interface AdminOrdersViewProps {
  initialData: AdminOrdersListResult;
  initialFilters: {
    q: string;
    status: string;
    paymentStatus: string;
    fulfillmentMethod: string;
    dateFrom: string;
    dateTo: string;
    sort: string;
    page: number;
  };
}

export function AdminOrdersView({
  initialData,
  initialFilters,
}: AdminOrdersViewProps) {
  const [data, setData] = useState<AdminOrdersListResult>(initialData);
  const [qInput, setQInput] = useState(initialFilters.q);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async (nextFilters: typeof filters) => {
    setLoading(true);
    setError(null);
    try {
      const sp = new URLSearchParams();
      if (nextFilters.q) sp.set("q", nextFilters.q);
      if (nextFilters.status !== "ALL") sp.set("status", nextFilters.status);
      if (nextFilters.paymentStatus !== "ALL") {
        sp.set("paymentStatus", nextFilters.paymentStatus);
      }
      if (nextFilters.fulfillmentMethod !== "ALL") {
        sp.set("fulfillmentMethod", nextFilters.fulfillmentMethod);
      }
      if (nextFilters.dateFrom) sp.set("dateFrom", nextFilters.dateFrom);
      if (nextFilters.dateTo) sp.set("dateTo", nextFilters.dateTo);
      if (nextFilters.sort !== "newest") sp.set("sort", nextFilters.sort);
      if (nextFilters.page > 1) sp.set("page", String(nextFilters.page));

      const qs = sp.toString();
      window.history.replaceState(
        null,
        "",
        qs ? `/admin/orders?${qs}` : "/admin/orders"
      );

      const res = await fetch(`/api/admin/orders${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error ?? "Failed to load orders.");
      }
      setData(json as AdminOrdersListResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const applyFilterPatch = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch, page: patch.page ?? 1 };
    setFilters(next);
    void fetchOrders(next);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    applyFilterPatch({ q: qInput.trim(), page: 1 });
  };

  const handleClearFilters = () => {
    setQInput("");
    const reset = {
      q: "",
      status: "ALL",
      paymentStatus: "ALL",
      fulfillmentMethod: "ALL",
      dateFrom: "",
      dateTo: "",
      sort: "newest",
      page: 1,
    };
    setFilters(reset);
    void fetchOrders(reset);
  };

  const hasActiveFilters =
    Boolean(filters.q) ||
    filters.status !== "ALL" ||
    filters.paymentStatus !== "ALL" ||
    filters.fulfillmentMethod !== "ALL" ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-headline text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Order Management
            </h1>
            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-primary tabular-nums">
              {data.total} {data.total === 1 ? "order" : "orders"}
            </span>
            {loading && <CircularSpinner size="xs" label="Refreshing orders" />}
          </div>
          <p className="mt-1 font-body text-sm text-slate-500">
            Search, filter, review, and update customer orders across the
            fulfillment lifecycle.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchOrders(filters)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-secondary hover:border-light-secondary font-label text-label-md transition-colors w-fit disabled:opacity-60"
        >
          <RefreshCw
            className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{loading ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      <section aria-label="Order status summary" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {[{ key: "ALL", label: "Total orders", value: Object.values(data.statusCounts).reduce((sum, count) => sum + count, 0), icon: Package }, { key: "PENDING_CONFIRMATION", label: "Pending confirmation", value: data.statusCounts.PENDING_CONFIRMATION ?? 0, icon: RefreshCw }, { key: "PROCESSING", label: "Processing", value: data.statusCounts.PROCESSING ?? 0, icon: Filter }, { key: "COMPLETED", label: "Completed", value: data.statusCounts.COMPLETED ?? 0, icon: Eye }, { key: "CANCELLED", label: "Cancelled", value: data.statusCounts.CANCELLED ?? 0, icon: X }].map((item) => <button key={item.key} type="button" onClick={() => applyFilterPatch({ status: item.key })} className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-blue-300"><div className="flex items-center justify-between gap-2"><span className="text-xs font-medium text-slate-500">{item.label}</span><item.icon className="h-4 w-4 text-blue-600"/></div><p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">{item.value}</p></button>)}
      </section>

      {/* Filters & Search */}
      <section
        aria-label="Order filters"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col gap-3"
      >
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Search by order # (GAD-...), customer name, or phone..."
              aria-label="Search orders"
              className="w-full h-10 pl-9 pr-3 rounded border border-light-outline-variant bg-light-surface-container-low font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:outline-none focus:border-light-secondary"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-10 px-4 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-md transition-colors shrink-0"
          >
            Search
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <select
            aria-label="Filter by order status"
            value={filters.status}
            onChange={(e) => applyFilterPatch({ status: e.target.value })}
            className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
          >
            <option value="ALL">All Order Statuses</option>
            {Object.entries(ORDER_STATUS_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by payment status"
            value={filters.paymentStatus}
            onChange={(e) =>
              applyFilterPatch({ paymentStatus: e.target.value })
            }
            className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
          >
            <option value="ALL">All Payment Statuses</option>
            {Object.entries(PAYMENT_STATUS_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by fulfillment method"
            value={filters.fulfillmentMethod}
            onChange={(e) =>
              applyFilterPatch({ fulfillmentMethod: e.target.value })
            }
            className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
          >
            <option value="ALL">All Fulfillment</option>
            <option value="STORE_PICKUP">Store Pickup</option>
            <option value="DELIVERY">Delivery</option>
          </select>

          <input
            type="date"
            aria-label="From date"
            value={filters.dateFrom}
            onChange={(e) => applyFilterPatch({ dateFrom: e.target.value })}
            className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
          />

          <input
            type="date"
            aria-label="To date"
            value={filters.dateTo}
            onChange={(e) => applyFilterPatch({ dateTo: e.target.value })}
            className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
          />

          <select
            aria-label="Sort orders"
            value={filters.sort}
            onChange={(e) => applyFilterPatch({ sort: e.target.value })}
            className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm text-light-on-surface"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="total-desc">Highest Total</option>
            <option value="total-asc">Lowest Total</option>
          </select>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
              <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filters active</span>
            </span>
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1 font-label text-label-sm text-light-secondary hover:underline"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="rounded border border-light-error bg-light-error-container/50 px-4 py-3 flex items-center gap-2.5 text-light-on-error-container"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-body text-body-md">{error}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 animate-pulse">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-14 rounded bg-light-surface-container-low"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && data.items.length === 0 && (
        <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-10 flex flex-col items-center text-center gap-3">
          <Package className="w-8 h-8 text-light-secondary" aria-hidden="true" />
          <h2 className="font-headline text-title-lg text-light-on-surface">
            No matching orders found
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            {hasActiveFilters
              ? "Try clearing or adjusting your search query and filters."
              : "Customer orders placed on the storefront will appear here."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-md"
            >
              Clear Filters
            </button>
          )}
        </section>
      )}

      {/* Desktop Table */}
      {!loading && data.items.length > 0 && (
        <>
          <div className="hidden md:block rounded-xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-label text-label-sm text-slate-500 uppercase">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Fulfillment</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-body text-body-sm">
                {data.items.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-light-surface-container-low/50 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-mono-sm font-semibold text-light-primary whitespace-nowrap">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="hover:text-light-secondary hover:underline"
                      >
                        #{order.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-light-on-surface">
                        {order.customerName}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-light-on-surface-variant whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm tabular-nums whitespace-nowrap">
                      {order.itemCount} ({order.unitCount}u)
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm font-semibold text-light-primary tabular-nums whitespace-nowrap">
                      {formatEtbExact(order.total)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {order.fulfillmentMethod === "STORE_PICKUP"
                        ? "Store Pickup"
                        : "Delivery"}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${getPaymentStatusBadgeClasses(
                          order.paymentStatus
                        )}`}
                      >
                        {
                          PAYMENT_STATUS_LABELS[
                            order.paymentStatus as AdminPaymentStatus
                          ]
                        }
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${getOrderStatusBadgeClasses(
                          order.status
                        )}`}
                      >
                        {ORDER_STATUS_LABELS[order.status as AdminOrderStatus]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-secondary hover:border-light-secondary font-label text-label-sm"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Manage</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden flex flex-col gap-3">
            {data.items.map((order) => (
              <Link
                key={order.id}
                href={`/admin/orders/${order.id}`}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-md font-semibold text-light-primary">
                    #{order.orderNumber}
                  </span>
                  <span className="font-mono text-mono-md font-semibold text-light-primary tabular-nums">
                    {formatEtbExact(order.total)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${getOrderStatusBadgeClasses(
                      order.status
                    )}`}
                  >
                    {ORDER_STATUS_LABELS[order.status as AdminOrderStatus]}
                  </span>
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${getPaymentStatusBadgeClasses(
                      order.paymentStatus
                    )}`}
                  >
                    {
                      PAYMENT_STATUS_LABELS[
                        order.paymentStatus as AdminPaymentStatus
                      ]
                    }
                  </span>
                  <span className="inline-flex px-2 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-[11px] leading-4">
                    {order.fulfillmentMethod === "STORE_PICKUP"
                      ? "Pickup"
                      : "Delivery"}
                  </span>
                </div>
                <div className="text-body-sm text-light-on-surface-variant flex items-center justify-between gap-2">
                  <span className="truncate">
                    {order.customerName} • {order.customerPhone}
                  </span>
                  <span className="shrink-0">
                    {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Page {data.page} of {data.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={data.page <= 1 || loading}
                  onClick={() => applyFilterPatch({ page: data.page - 1 })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={data.page >= data.totalPages || loading}
                  onClick={() => applyFilterPatch({ page: data.page + 1 })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
