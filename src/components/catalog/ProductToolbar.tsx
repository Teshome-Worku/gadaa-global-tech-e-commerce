"use client";

import React from "react";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import type {
  ActiveFilterChip,
  SortOption,
  ViewMode,
} from "@/lib/productFilters";

interface ProductToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  sortBy: SortOption;
  onSortChange: (val: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (val: ViewMode) => void;
  totalMatching: number;
  showingFrom: number;
  showingTo: number;
  activeFilterCount: number;
  activeChips: ActiveFilterChip[];
  onRemoveChip: (chip: ActiveFilterChip) => void;
  onClearAll: () => void;
  onOpenMobileFilters: () => void;
  desktopFiltersOpen: boolean;
  onToggleDesktopFilters: () => void;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Sort: Featured" },
  { value: "newest", label: "Sort: Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

export function ProductToolbar({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  totalMatching,
  showingFrom,
  showingTo,
  activeFilterCount,
  activeChips,
  onRemoveChip,
  onClearAll,
  onOpenMobileFilters,
  desktopFiltersOpen,
  onToggleDesktopFilters,
}: ProductToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* Main Toolbar Bar */}
      <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Search Within Catalog + Result Summary */}
        <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
          {!desktopFiltersOpen && (
            <button
              type="button"
              onClick={onToggleDesktopFilters}
              aria-label="Open product filters"
              title="Open filters"
              className="hidden lg:inline-flex shrink-0 items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-label-md text-light-primary transition-colors hover:border-light-secondary hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-light-secondary px-1 font-label text-[11px] leading-none text-light-on-secondary tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}
          <div className="relative flex-1 xl:max-w-md flex items-center">
            <label htmlFor="catalog-inline-search" className="sr-only">
              Search within products
            </label>
            <Search
              className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-inline-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search within products (e.g. HP Laptop, Galaxy, Canon)..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-8 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear catalog search"
                className="absolute right-2.5 p-0.5 text-light-on-surface-variant hover:text-light-on-surface"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
            {totalMatching > 0
              ? `Showing ${showingFrom}–${showingTo} of ${totalMatching} products`
              : "0 matching products"}
          </p>
        </div>

        {/* Right Controls: Mobile Filters + Sort Dropdown + Grid/List Toggle */}
        <div className="flex items-center justify-between xl:justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileFilters}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:border-light-secondary font-label text-label-md transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-[11px] leading-none tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-label text-label-md text-light-on-surface focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {/* Grid / List View Switcher */}
            <div
              role="group"
              aria-label="View mode"
              className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5"
            >
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                className={`inline-flex items-center justify-center w-8 h-8 rounded-sm transition-colors duration-state-change ${
                  viewMode === "grid"
                    ? "bg-light-surface-container-lowest text-light-secondary shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                className={`inline-flex items-center justify-center w-8 h-8 rounded-sm transition-colors duration-state-change ${
                  viewMode === "list"
                    ? "bg-light-surface-container-lowest text-light-secondary shadow-sm"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                <List className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Active Filter Chips */}
      {activeChips.length > 0 && (
        <div
          aria-label="Active filters"
          className="flex flex-wrap items-center gap-2"
        >
          {activeChips.map((chip) => (
            <span
              key={chip.id}
              className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full border border-light-secondary bg-light-surface-container-lowest text-light-primary"
            >
              <span className="font-label text-label-md">{chip.label}</span>
              <button
                type="button"
                onClick={() => onRemoveChip(chip)}
                aria-label={`Remove ${chip.label}`}
                className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={onClearAll}
            className="font-label text-label-md text-light-secondary hover:underline px-2 py-1"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
