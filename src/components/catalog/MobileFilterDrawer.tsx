"use client";

import React, { useEffect } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import type { FilterState } from "@/lib/productFilters";
import type { CatalogCategoryMeta, CatalogProduct } from "@/lib/types/catalog";
import { ProductFilters } from "./ProductFilters";

interface MobileFilterDrawerProps {
  open: boolean;
  onClose: () => void;
  products: CatalogProduct[];
  categories: CatalogCategoryMeta[];
  brands: string[];
  filters: FilterState;
  activeFilterCount: number;
  matchingCount: number;
  onChange: (updater: (prev: FilterState) => FilterState) => void;
  onClearAll: () => void;
}

export function MobileFilterDrawer({
  open,
  onClose,
  products,
  categories,
  brands,
  filters,
  activeFilterCount,
  matchingCount,
  onChange,
  onClearAll,
}: MobileFilterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Filter catalog products"
    >
      <button
        type="button"
        aria-label="Close filters panel"
        onClick={onClose}
        className="fixed inset-0 bg-light-primary/70 transition-opacity duration-surface-enter"
      />

      <aside className="relative z-10 w-full max-w-[360px] h-full bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col">
        {/* Sticky Drawer Header */}
        <div className="px-4 py-3.5 bg-light-primary text-light-on-primary flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span className="font-headline text-title-md">Filter Catalog</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="w-8 h-8 rounded border border-light-outline flex items-center justify-center text-light-on-primary hover:bg-light-primary-container transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Filter Groups */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <ProductFilters
            products={products}
            categories={categories}
            brands={brands}
            filters={filters}
            activeFilterCount={activeFilterCount}
            onChange={onChange}
            onClearAll={onClearAll}
            hideHeader
          />
        </div>

        {/* Sticky Footer CTA */}
        <div className="p-4 bg-light-surface-container-low border-t border-light-outline-variant flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClearAll}
            disabled={activeFilterCount === 0}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary font-label text-label-md disabled:opacity-45 disabled:pointer-events-none"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Clear All</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-lg transition-colors tabular-nums"
          >
            Apply ({matchingCount})
          </button>
        </div>
      </aside>
    </div>
  );
}
