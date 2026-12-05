"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  History,
  RefreshCw,
  Search,
  Settings2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { StaffRole } from "@/generated/prisma/enums";
import type {
  AdminInventoryListResult,
  AdminInventoryRow,
  InventoryStockStatus,
  StockMovementRow,
} from "@/lib/services/admin/adminInventoryService";
import { StoreProductImage } from "@/components/StoreProductImage";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

interface AdminInventoryViewProps {
  userRole: StaffRole;
  initialInventory: AdminInventoryListResult;
  initialMovements: {
    items: StockMovementRow[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  initialFilters: {
    q: string;
    category: string;
    stockStatus: string;
    sort: string;
    page: number;
  };
}

const STOCK_STATUS_BADGE: Record<
  InventoryStockStatus,
  { label: string; cls: string }
> = {
  IN_STOCK: {
    label: "In Stock",
    cls: "bg-success-container text-on-success-container",
  },
  LOW_STOCK: {
    label: "Low Stock",
    cls: "bg-warning-container text-on-warning-container",
  },
  OUT_OF_STOCK: {
    label: "Out of Stock",
    cls: "bg-light-error-container text-light-on-error-container",
  },
  ON_REQUEST: {
    label: "On Request",
    cls: "bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant",
  },
};

export function AdminInventoryView({
  userRole,
  initialInventory,
  initialMovements,
  initialFilters,
}: AdminInventoryViewProps) {
  const [activeTab, setActiveTab] = useState<"stock" | "movements">("stock");
  const [inventory, setInventory] =
    useState<AdminInventoryListResult>(initialInventory);
  const [movements, setMovements] = useState(initialMovements);

  const [qInput, setQInput] = useState(initialFilters.q);
  const [filters, setFilters] = useState(initialFilters);
  const [movementTypeFilter, setMovementTypeFilter] = useState("ALL");
  const [movementPage, setMovementPage] = useState(1);

  const [loadingStock, setLoadingStock] = useState(false);
  const [loadingMovements, setLoadingMovements] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Stock adjustment modal state
  const [adjustTarget, setAdjustTarget] = useState<AdminInventoryRow | null>(
    null
  );
  const [movementType, setMovementType] = useState<
    "RESTOCK" | "DAMAGED" | "CORRECTION" | "RETURNED" | "OTHER"
  >("RESTOCK");
  const [adjustmentDelta, setAdjustmentDelta] = useState<string>("1");
  const [adjustmentReason, setAdjustmentReason] = useState("");
  const [submittingAdjust, setSubmittingAdjust] = useState(false);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  // Threshold settings modal state (ADMIN only)
  const [settingsTarget, setSettingsTarget] =
    useState<AdminInventoryRow | null>(null);
  const [thresholdInput, setThresholdInput] = useState<string>("3");
  const [onRequestInput, setOnRequestInput] = useState(false);
  const [submittingSettings, setSubmittingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  useEffect(() => {
    setInventory(initialInventory);
  }, [initialInventory]);

  const fetchInventory = async (nextFilters: typeof filters) => {
    setLoadingStock(true);
    try {
      const sp = new URLSearchParams();
      if (nextFilters.q) sp.set("q", nextFilters.q);
      if (nextFilters.category !== "ALL")
        sp.set("category", nextFilters.category);
      if (nextFilters.stockStatus !== "ALL")
        sp.set("stockStatus", nextFilters.stockStatus);
      if (nextFilters.sort !== "available-asc")
        sp.set("sort", nextFilters.sort);
      if (nextFilters.page > 1) sp.set("page", String(nextFilters.page));

      const qs = sp.toString();
      window.history.replaceState(
        null,
        "",
        qs ? `/admin/inventory?${qs}` : "/admin/inventory"
      );

      const res = await fetch(`/api/admin/inventory${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error ?? "Failed to load inventory.");
      setInventory(json as AdminInventoryListResult);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error ? err.message : "Failed to load inventory.",
      });
    } finally {
      setLoadingStock(false);
    }
  };

  const fetchMovements = async (nextType: string, nextPage: number) => {
    setLoadingMovements(true);
    try {
      const sp = new URLSearchParams();
      if (nextType !== "ALL") sp.set("movementType", nextType);
      sp.set("page", String(nextPage));
      const res = await fetch(`/api/admin/inventory/movements?${sp.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error ?? "Failed to load stock movement history.");
      }
      setMovements(json);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Failed to load stock movement history.",
      });
    } finally {
      setLoadingMovements(false);
    }
  };

  const applyFilterPatch = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch, page: patch.page ?? 1 };
    setFilters(next);
    void fetchInventory(next);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    applyFilterPatch({ q: qInput.trim(), page: 1 });
  };

  const openAdjustModal = (row: AdminInventoryRow) => {
    setAdjustTarget(row);
    setMovementType("RESTOCK");
    setAdjustmentDelta("1");
    setAdjustmentReason("");
    setAdjustError(null);
  };

  const handleAdjustSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!adjustTarget || submittingAdjust) return;

    const parsedDelta = Number.parseInt(adjustmentDelta, 10);
    if (!Number.isFinite(parsedDelta) || parsedDelta === 0) {
      setAdjustError("Please enter a non-zero integer adjustment amount.");
      return;
    }

    const projected = adjustTarget.quantity + parsedDelta;
    if (projected < 0) {
      setAdjustError("Negative physical stock is not permitted.");
      return;
    }
    if (projected < adjustTarget.reservedQuantity) {
      setAdjustError(
        `Physical stock cannot be lower than the ${adjustTarget.reservedQuantity} reserved units.`
      );
      return;
    }
    if (adjustmentReason.trim().length < 3) {
      setAdjustError("Please enter a clear reason (at least 3 characters).");
      return;
    }

    setSubmittingAdjust(true);
    setAdjustError(null);

    try {
      const res = await fetch("/api/admin/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: adjustTarget.productId,
          movementType,
          adjustmentDelta: parsedDelta,
          reason: adjustmentReason.trim(),
        }),
        cache: "no-store",
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
        item?: AdminInventoryRow;
      } | null;

      if (!res.ok || !json?.item) {
        setAdjustError(json?.error ?? "Failed to apply stock adjustment.");
        return;
      }

      setAdjustTarget(null);
      setFeedback({
        type: "success",
        message: `Updated ${json.item.name} (${json.item.sku}): physical stock is now ${json.item.quantity} (${json.item.availableQuantity} available).`,
      });
      void fetchInventory(filters);
      void fetchMovements(movementTypeFilter, 1);
    } catch {
      setAdjustError("Network error while adjusting stock.");
    } finally {
      setSubmittingAdjust(false);
    }
  };

  const openSettingsModal = (row: AdminInventoryRow) => {
    setSettingsTarget(row);
    setThresholdInput(String(row.lowStockThreshold));
    setOnRequestInput(row.availableOnRequest);
    setSettingsError(null);
  };

  const handleSettingsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!settingsTarget || submittingSettings) return;

    const parsedThreshold = Number.parseInt(thresholdInput, 10);
    if (!Number.isFinite(parsedThreshold) || parsedThreshold < 0) {
      setSettingsError("Low-stock threshold must be 0 or greater.");
      return;
    }

    setSubmittingSettings(true);
    setSettingsError(null);

    try {
      const res = await fetch("/api/admin/inventory/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: settingsTarget.productId,
          lowStockThreshold: parsedThreshold,
          availableOnRequest: onRequestInput,
        }),
        cache: "no-store",
      });

      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setSettingsError(json?.error ?? "Failed to update threshold settings.");
        return;
      }

      const targetName = settingsTarget.name;
      setSettingsTarget(null);
      setFeedback({
        type: "success",
        message: `Updated low-stock threshold for ${targetName} to ${parsedThreshold}.`,
      });
      void fetchInventory(filters);
    } catch {
      setSettingsError("Network error while updating settings.");
    } finally {
      setSubmittingSettings(false);
    }
  };

  const deltaNum = Number.parseInt(adjustmentDelta, 10);
  const projectedPhysical =
    adjustTarget && Number.isFinite(deltaNum)
      ? adjustTarget.quantity + deltaNum
      : adjustTarget?.quantity ?? 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-light-outline-variant">
        <div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Inventory Operations
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Monitor live stock levels, configurable low-stock alerts, manual
            adjustments, and stock movement history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("stock")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded font-label text-label-md transition-colors ${
              activeTab === "stock"
                ? "bg-light-primary text-light-on-primary"
                : "border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
            }`}
          >
            <Boxes className="w-4 h-4" aria-hidden="true" />
            <span>Stock Levels</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("movements");
              void fetchMovements(movementTypeFilter, movementPage);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded font-label text-label-md transition-colors ${
              activeTab === "movements"
                ? "bg-light-primary text-light-on-primary"
                : "border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
            }`}
          >
            <History className="w-4 h-4" aria-hidden="true" />
            <span>Movement History</span>
          </button>
        </div>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { key: "ALL", label: "All Products", value: inventory.counts.totalProducts },
          { key: "IN_STOCK", label: "Healthy Stock", value: inventory.counts.inStock },
          { key: "LOW_STOCK", label: "Low Stock", value: inventory.counts.lowStock },
          { key: "OUT_OF_STOCK", label: "Out of Stock", value: inventory.counts.outOfStock },
          { key: "ON_REQUEST", label: "On Request", value: inventory.counts.onRequest },
        ].map((card) => {
          const active = filters.stockStatus === card.key && activeTab === "stock";
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => {
                setActiveTab("stock");
                applyFilterPatch({ stockStatus: card.key });
              }}
              className={`text-left rounded border p-3.5 transition-colors ${
                active
                  ? "border-light-secondary bg-light-surface-container-low ring-1 ring-light-secondary"
                  : "border-light-outline-variant bg-light-surface-container-lowest hover:border-light-secondary"
              }`}
            >
              <p className="font-label text-label-sm text-light-on-surface-variant">
                {card.label}
              </p>
              <p className="font-mono text-title-lg font-semibold text-light-primary tabular-nums mt-1">
                {card.value}
              </p>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded border px-4 py-3 flex items-center justify-between gap-2.5 ${
            feedback.type === "error"
              ? "border-light-error bg-light-error-container/50 text-light-on-error-container"
              : "border-success/40 bg-success-container text-on-success-container"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "error" ? (
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="font-body text-body-md">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {activeTab === "stock" ? (
        <>
          {/* Filters */}
          <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3">
            <form
              onSubmit={handleSearch}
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
                  placeholder="Search by product name or SKU..."
                  aria-label="Search inventory"
                  className="w-full h-10 pl-9 pr-3 rounded border border-light-outline-variant bg-light-surface-container-low font-body text-body-md text-light-on-surface"
                />
              </div>
              <button
                type="submit"
                disabled={loadingStock}
                className="h-10 px-4 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-md shrink-0"
              >
                Search
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                aria-label="Filter by category"
                value={filters.category}
                onChange={(e) => applyFilterPatch({ category: e.target.value })}
                className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm"
              >
                <option value="ALL">All Categories</option>
                {inventory.categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by stock status"
                value={filters.stockStatus}
                onChange={(e) =>
                  applyFilterPatch({ stockStatus: e.target.value })
                }
                className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm"
              >
                <option value="ALL">All Stock Statuses</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
                <option value="ON_REQUEST">Available on Request</option>
              </select>

              <select
                aria-label="Sort inventory"
                value={filters.sort}
                onChange={(e) => applyFilterPatch({ sort: e.target.value })}
                className="h-9 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm"
              >
                <option value="available-asc">Available Stock: Low to High</option>
                <option value="available-desc">Available Stock: High to Low</option>
                <option value="stock-asc">Physical Stock: Low to High</option>
                <option value="stock-desc">Physical Stock: High to Low</option>
                <option value="name-asc">Product Name: A to Z</option>
              </select>
            </div>
          </section>

          {loadingStock ? (
            <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 animate-pulse">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-14 rounded bg-light-surface-container-low"
                />
              ))}
            </div>
          ) : inventory.items.length === 0 ? (
            <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center font-body text-body-md text-light-on-surface-variant">
              No inventory items matched your filters.
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant uppercase">
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">SKU</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Physical</th>
                      <th className="py-3 px-4 text-right">Reserved</th>
                      <th className="py-3 px-4 text-right">Available</th>
                      <th className="py-3 px-4 text-right">Min Alert</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-surface-container font-body text-body-sm">
                    {inventory.items.map((row) => {
                      const badge = STOCK_STATUS_BADGE[row.stockStatus];
                      return (
                        <tr
                          key={row.productId}
                          className="hover:bg-light-surface-container-low/50"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <div className="relative w-10 h-10 rounded-sm border border-light-surface-container bg-light-surface-container-low overflow-hidden shrink-0">
                                <StoreProductImage
                                  src={row.imageUrl}
                                  alt={row.name}
                                  imageFit="contain"
                                  sizes="40px"
                                />
                              </div>
                              <span className="font-medium text-light-on-surface line-clamp-2">
                                {row.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                            {row.sku}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {row.categoryName}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-mono-sm tabular-nums">
                            {row.quantity}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                            {row.reservedQuantity}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-mono-md font-semibold text-light-primary tabular-nums">
                            {row.availableQuantity}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                            {row.lowStockThreshold}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] leading-4 ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openAdjustModal(row)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-secondary hover:border-light-secondary font-label text-label-sm"
                              >
                                <SlidersHorizontal
                                  className="w-3.5 h-3.5"
                                  aria-hidden="true"
                                />
                                <span>Adjust</span>
                              </button>
                              {userRole === "ADMIN" && (
                                <button
                                  type="button"
                                  onClick={() => openSettingsModal(row)}
                                  aria-label={`Configure threshold for ${row.name}`}
                                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-secondary hover:text-light-secondary"
                                >
                                  <Settings2
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden flex flex-col gap-3">
                {inventory.items.map((row) => {
                  const badge = STOCK_STATUS_BADGE[row.stockStatus];
                  return (
                    <div
                      key={row.productId}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative w-12 h-12 rounded-sm border border-light-surface-container bg-light-surface-container-low overflow-hidden shrink-0">
                          <StoreProductImage
                            src={row.imageUrl}
                            alt={row.name}
                            imageFit="contain"
                            sizes="48px"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-headline text-title-sm text-light-on-surface">
                            {row.name}
                          </p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant">
                            {row.sku} • {row.categoryName}
                          </p>
                        </div>
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full font-label text-[11px] shrink-0 ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center rounded bg-light-surface-container-low p-2 font-mono text-mono-sm tabular-nums">
                        <div>
                          <span className="block font-body text-[11px] text-light-on-surface-variant">
                            Phys
                          </span>
                          {row.quantity}
                        </div>
                        <div>
                          <span className="block font-body text-[11px] text-light-on-surface-variant">
                            Res
                          </span>
                          {row.reservedQuantity}
                        </div>
                        <div>
                          <span className="block font-body text-[11px] text-light-on-surface-variant">
                            Avail
                          </span>
                          <strong>{row.availableQuantity}</strong>
                        </div>
                        <div>
                          <span className="block font-body text-[11px] text-light-on-surface-variant">
                            Min
                          </span>
                          {row.lowStockThreshold}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openAdjustModal(row)}
                          className="flex-1 h-9 rounded bg-light-secondary text-light-on-secondary font-label text-label-sm inline-flex items-center justify-center gap-1.5"
                        >
                          <SlidersHorizontal
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                          <span>Adjust Stock</span>
                        </button>
                        {userRole === "ADMIN" && (
                          <button
                            type="button"
                            onClick={() => openSettingsModal(row)}
                            className="h-9 px-3 rounded border border-light-outline-variant text-light-on-surface font-label text-label-sm inline-flex items-center gap-1"
                          >
                            <Settings2
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>Threshold</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {inventory.totalPages > 1 && (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Page {inventory.page} of {inventory.totalPages} (
                    {inventory.total} items)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={inventory.page <= 1 || loadingStock}
                      onClick={() =>
                        applyFilterPatch({ page: inventory.page - 1 })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      disabled={
                        inventory.page >= inventory.totalPages || loadingStock
                      }
                      onClick={() =>
                        applyFilterPatch({ page: inventory.page + 1 })
                      }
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
        </>
      ) : (
        /* Stock Movement History Tab */
        <section className="flex flex-col gap-4">
          <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-wrap items-center justify-between gap-3">
            <select
              aria-label="Filter movement type"
              value={movementTypeFilter}
              onChange={(e) => {
                const next = e.target.value;
                setMovementTypeFilter(next);
                setMovementPage(1);
                void fetchMovements(next, 1);
              }}
              className="h-9 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm"
            >
              <option value="ALL">All Movement Types</option>
              <option value="ORDER_RESERVED">Order Reserved</option>
              <option value="ORDER_FULFILLED">Order Fulfilled</option>
              <option value="ORDER_CANCELLED_RELEASE">
                Order Cancelled (Released)
              </option>
              <option value="RESTOCK">Restock</option>
              <option value="DAMAGED">Damaged</option>
              <option value="CORRECTION">Manual Correction</option>
              <option value="RETURNED">Customer Return</option>
              <option value="OTHER">Other</option>
            </select>

            <button
              type="button"
              onClick={() => void fetchMovements(movementTypeFilter, movementPage)}
              disabled={loadingMovements}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-sm text-light-secondary"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingMovements ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Refresh History</span>
            </button>
          </div>

          {loadingMovements ? (
            <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 animate-pulse">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-12 rounded bg-light-surface-container-low"
                />
              ))}
            </div>
          ) : movements.items.length === 0 ? (
            <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center font-body text-body-md text-light-on-surface-variant">
              No stock movements recorded yet.
            </div>
          ) : (
            <>
              <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest divide-y divide-light-surface-container">
                {movements.items.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <span className="inline-flex px-2 py-0.5 rounded-full bg-light-surface-container text-light-primary font-label text-[11px]">
                          {m.movementType}
                        </span>
                        <span className="font-headline text-title-sm text-light-on-surface truncate">
                          {m.productName ?? "Deleted Product"}
                        </span>
                        {m.productSku && (
                          <span className="font-mono text-mono-sm text-light-outline">
                            {m.productSku}
                          </span>
                        )}
                        {m.orderId && m.orderNumber && (
                          <Link
                            href={`/admin/orders/${m.orderId}`}
                            className="font-mono text-mono-sm text-light-secondary hover:underline"
                          >
                            #{m.orderNumber}
                          </Link>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {m.reason} • By{" "}
                        <strong className="font-medium text-light-on-surface">
                          {m.actorName}
                        </strong>
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-baseline sm:items-end justify-between shrink-0 gap-1">
                      <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                        {m.quantityChanged !== 0
                          ? `Phys ${m.previousQuantity}→${m.newQuantity} (${
                              m.quantityChanged > 0
                                ? `+${m.quantityChanged}`
                                : m.quantityChanged
                            })`
                          : `Phys ${m.newQuantity}`}{" "}
                        | Res {m.previousReserved}→{m.newReserved}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {new Date(m.createdAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {movements.totalPages > 1 && (
                <div className="flex items-center justify-between gap-3">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Page {movements.page} of {movements.totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={movements.page <= 1 || loadingMovements}
                      onClick={() => {
                        const p = movements.page - 1;
                        setMovementPage(p);
                        void fetchMovements(movementTypeFilter, p);
                      }}
                      className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={
                        movements.page >= movements.totalPages || loadingMovements
                      }
                      onClick={() => {
                        const p = movements.page + 1;
                        setMovementPage(p);
                        void fetchMovements(movementTypeFilter, p);
                      }}
                      className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Stock Adjustment Modal */}
      {adjustTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="adjust-stock-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAdjustSubmit}
            className="max-w-md w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-xl flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="adjust-stock-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  Adjust Physical Stock
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {adjustTarget.name} ({adjustTarget.sku})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                aria-label="Close adjustment modal"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded bg-light-surface-container-low p-3 text-center font-mono text-mono-sm">
              <div>
                <span className="block font-body text-[11px] text-light-on-surface-variant">
                  Current Phys
                </span>
                {adjustTarget.quantity}
              </div>
              <div>
                <span className="block font-body text-[11px] text-light-on-surface-variant">
                  Reserved
                </span>
                {adjustTarget.reservedQuantity}
              </div>
              <div>
                <span className="block font-body text-[11px] text-light-on-surface-variant">
                  New Phys
                </span>
                <strong
                  className={
                    projectedPhysical < adjustTarget.reservedQuantity ||
                    projectedPhysical < 0
                      ? "text-light-error"
                      : "text-light-primary"
                  }
                >
                  {projectedPhysical}
                </strong>
              </div>
            </div>

            {adjustError && (
              <div
                role="alert"
                className="rounded border border-light-error bg-light-error-container/50 px-3 py-2 font-body text-body-sm text-light-on-error-container"
              >
                {adjustError}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="adjust-type"
                className="font-label text-label-sm text-light-on-surface"
              >
                Movement Type
              </label>
              <select
                id="adjust-type"
                value={movementType}
                onChange={(e) =>
                  setMovementType(e.target.value as typeof movementType)
                }
                className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-md"
              >
                <option value="RESTOCK">New Stock Received (+)</option>
                <option value="RETURNED">Returned Products (+)</option>
                <option value="DAMAGED">Damaged / Write-off (-)</option>
                <option value="CORRECTION">Manual Stock Correction (+/-)</option>
                <option value="OTHER">Other Documented Adjustment</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="adjust-delta"
                className="font-label text-label-sm text-light-on-surface"
              >
                Adjustment Quantity (use negative e.g. -2 to deduct)
              </label>
              <input
                id="adjust-delta"
                type="number"
                required
                value={adjustmentDelta}
                onChange={(e) => setAdjustmentDelta(e.target.value)}
                className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="adjust-reason"
                className="font-label text-label-sm text-light-on-surface"
              >
                Reason <span className="text-light-error">*</span>
              </label>
              <textarea
                id="adjust-reason"
                rows={2}
                required
                minLength={3}
                maxLength={400}
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                placeholder="Supplier invoice #, physical audit note, or damage detail..."
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-body text-body-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={submittingAdjust}
                onClick={() => setAdjustTarget(null)}
                className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingAdjust}
                className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-md inline-flex items-center gap-2"
              >
                {submittingAdjust && (
                  <CircularSpinner size="xs" label="Saving stock adjustment" />
                )}
                <span>Save Adjustment</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Low-Stock Threshold Modal (ADMIN only) */}
      {settingsTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="threshold-modal-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSettingsSubmit}
            className="max-w-md w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-xl flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="threshold-modal-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  Inventory Threshold Settings
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {settingsTarget.name} ({settingsTarget.sku})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsTarget(null)}
                aria-label="Close threshold modal"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {settingsError && (
              <div
                role="alert"
                className="rounded border border-light-error bg-light-error-container/50 px-3 py-2 font-body text-body-sm text-light-on-error-container"
              >
                {settingsError}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="threshold-input"
                className="font-label text-label-sm text-light-on-surface"
              >
                Low-Stock Alert Threshold (0 disables alert)
              </label>
              <input
                id="threshold-input"
                type="number"
                min={0}
                max={1000}
                required
                value={thresholdInput}
                onChange={(e) => setThresholdInput(e.target.value)}
                className="h-10 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-md"
              />
            </div>

            <label className="inline-flex items-center gap-2 font-body text-body-sm text-light-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={onRequestInput}
                onChange={(e) => setOnRequestInput(e.target.checked)}
                className="accent-light-secondary w-4 h-4"
              />
              <span>Allow &ldquo;Available on Request&rdquo; when stock is 0</span>
            </label>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={submittingSettings}
                onClick={() => setSettingsTarget(null)}
                className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingSettings}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-2"
              >
                {submittingSettings && (
                  <CircularSpinner size="xs" label="Saving settings" />
                )}
                <span>Save Settings</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
