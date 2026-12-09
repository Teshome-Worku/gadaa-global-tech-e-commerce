"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import type {
  CatalogCategoryMeta,
  CatalogCategorySlug,
  CatalogProduct,
  ProductAvailability,
  ProductCondition,
} from "@/lib/types/catalog";
import {
  AVAILABILITY_OPTIONS,
  CONDITION_OPTIONS,
  PRICE_PRESETS,
  filterProducts,
  getActiveSpecFacets,
  pruneSpecsForCategories,
  SLIDER_MAX_PRICE,
  SLIDER_MIN_PRICE,
  type FilterState,
  type PricePresetId,
  type SpecFilterKey,
} from "@/lib/productFilters";
import { FilterAccordion } from "./FilterAccordion";
import { PriceRangeFilter } from "./PriceRangeFilter";

interface ProductFiltersProps {
  products: CatalogProduct[];
  categories: CatalogCategoryMeta[];
  brands: string[];
  filters: FilterState;
  activeFilterCount: number;
  onChange: (updater: (prev: FilterState) => FilterState) => void;
  onClearAll: () => void;
  onClose?: () => void;
  hideHeader?: boolean;
}

export function ProductFilters({
  products,
  categories,
  brands,
  filters,
  activeFilterCount,
  onChange,
  onClearAll,
  onClose,
  hideHeader = false,
}: ProductFiltersProps) {
  const [brandSearch, setBrandSearch] = useState("");

  // Compute cross-filtered facet counts for accurate live numbers
  const presetCounts = useMemo(() => {
    const base = filterProducts(products, filters, "price");
    const counts = {} as Record<PricePresetId, number>;
    for (const preset of PRICE_PRESETS) {
      counts[preset.id] = base.filter(
        (p) => p.price >= preset.min && p.price <= preset.max
      ).length;
    }
    return counts;
  }, [products, filters]);

  const categoryCounts = useMemo(() => {
    const base = filterProducts(products, filters, "category");
    const counts = {} as Record<CatalogCategorySlug, number>;
    for (const cat of categories) {
      counts[cat.slug] = base.filter((p) => p.category === cat.slug).length;
    }
    return counts;
  }, [products, categories, filters]);

  const brandOptions = useMemo(() => {
    const base = filterProducts(products, filters, "brand");
    const allBrands =
      brands.length > 0
        ? brands
        : Array.from(new Set(products.map((p) => p.brand))).sort((a, b) =>
            a.localeCompare(b)
          );
    const trimmed = brandSearch.trim().toLowerCase();
    return allBrands
      .map((brand) => ({
        brand,
        count: base.filter((p) => p.brand === brand).length,
      }))
      .filter((item) =>
        trimmed ? item.brand.toLowerCase().includes(trimmed) : true
      );
  }, [products, brands, filters, brandSearch]);

  const availabilityCounts = useMemo(() => {
    const base = filterProducts(products, filters, "availability");
    const counts = {} as Record<ProductAvailability, number>;
    for (const av of AVAILABILITY_OPTIONS) {
      counts[av] = base.filter((p) => p.availability === av).length;
    }
    return counts;
  }, [products, filters]);

  const conditionCounts = useMemo(() => {
    const base = filterProducts(products, filters, "condition");
    const counts = {} as Record<ProductCondition, number>;
    for (const cond of CONDITION_OPTIONS) {
      counts[cond] = base.filter((p) => p.condition === cond).length;
    }
    return counts;
  }, [products, filters]);

  const activeSpecFacets = useMemo(
    () => getActiveSpecFacets(filters.categories),
    [filters.categories]
  );

  const specValueGroups = useMemo(() => {
    if (activeSpecFacets.length === 0) return [];
    const categoryPool = products.filter((p) =>
      filters.categories.includes(p.category)
    );
    return activeSpecFacets
      .map((meta) => {
        const filteredExcludingSpec = filterProducts(
          products,
          filters,
          meta.key
        );
        const possibleValues = Array.from(
          new Set(
            categoryPool
              .map((p) => p.specifications[meta.key])
              .filter((v): v is string => Boolean(v))
          )
        ).sort((a, b) => a.localeCompare(b));

        const options = possibleValues.map((value) => ({
          value,
          count: filteredExcludingSpec.filter(
            (p) => p.specifications[meta.key] === value
          ).length,
        }));

        return {
          meta,
          options,
        };
      })
      .filter((group) => group.options.length > 0);
  }, [products, activeSpecFacets, filters]);

  function toggleCategory(slug: CatalogCategorySlug) {
    onChange((prev) => {
      const exists = prev.categories.includes(slug);
      const nextCategories = exists
        ? prev.categories.filter((c) => c !== slug)
        : [...prev.categories, slug];
      return {
        ...prev,
        categories: nextCategories,
        specs: pruneSpecsForCategories(prev.specs, nextCategories),
      };
    });
  }

  function toggleBrand(brand: string) {
    onChange((prev) => {
      const exists = prev.brands.includes(brand);
      return {
        ...prev,
        brands: exists
          ? prev.brands.filter((b) => b !== brand)
          : [...prev.brands, brand],
      };
    });
  }

  function toggleAvailability(av: ProductAvailability) {
    onChange((prev) => {
      const exists = prev.availability.includes(av);
      return {
        ...prev,
        availability: exists
          ? prev.availability.filter((a) => a !== av)
          : [...prev.availability, av],
      };
    });
  }

  function toggleCondition(cond: ProductCondition) {
    onChange((prev) => {
      const exists = prev.conditions.includes(cond);
      return {
        ...prev,
        conditions: exists
          ? prev.conditions.filter((c) => c !== cond)
          : [...prev.conditions, cond],
      };
    });
  }

  function toggleSpecValue(key: SpecFilterKey, value: string) {
    onChange((prev) => {
      const current = prev.specs[key] ?? [];
      const exists = current.includes(value);
      const nextValues = exists
        ? current.filter((v) => v !== value)
        : [...current, value];
      const nextSpecs = { ...prev.specs };
      if (nextValues.length > 0) nextSpecs[key] = nextValues;
      else delete nextSpecs[key];
      return {
        ...prev,
        specs: nextSpecs,
      };
    });
  }

  return (
    <div className="flex flex-col">
      {!hideHeader && (
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-light-outline-variant">
          <div className="flex items-center gap-2">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Filters
            </h2>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product filters"
                title="Close filters"
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-light-outline-variant text-light-on-surface-variant transition-colors hover:border-light-secondary hover:bg-light-surface-container hover:text-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* A. Price Filter (Presets + Dual Slider + Min/Max Inputs) */}
      <PriceRangeFilter
        selectedPreset={filters.pricePreset}
        priceMin={filters.priceMin}
        priceMax={filters.priceMax}
        presetCounts={presetCounts}
        onSelectPreset={(presetId) => {
          onChange((prev) => {
            if (!presetId) {
              return {
                ...prev,
                pricePreset: null,
                priceMin: SLIDER_MIN_PRICE,
                priceMax: SLIDER_MAX_PRICE,
              };
            }
            const found = PRICE_PRESETS.find((p) => p.id === presetId)!;
            return {
              ...prev,
              pricePreset: presetId,
              priceMin: found.min,
              priceMax: found.max,
            };
          });
        }}
        onChangeCustomRange={(min, max) => {
          onChange((prev) => ({
            ...prev,
            pricePreset: null,
            priceMin: min,
            priceMax: max,
          }));
        }}
      />

      {/* B. Category Filter */}
      <FilterAccordion
        title="Category"
        activeCount={filters.categories.length}
      >
        <div className="flex flex-col gap-2">
          {categories.map((cat) => {
            const checked = filters.categories.includes(cat.slug);
            const count = categoryCounts[cat.slug] ?? 0;
            return (
              <label
                key={cat.slug}
                className="flex items-center justify-between gap-2 cursor-pointer group"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.slug)}
                    className="w-4 h-4 rounded-sm accent-light-secondary cursor-pointer shrink-0"
                  />
                  <span
                    className={`font-body text-body-md truncate transition-colors ${
                      checked
                        ? "text-light-secondary font-medium"
                        : "text-light-on-surface group-hover:text-light-secondary"
                    }`}
                  >
                    {cat.name}
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </FilterAccordion>

      {/* F. Category-Specific Dynamic Specifications */}
      {filters.categories.length > 0 ? (
        specValueGroups.map(({ meta, options }) => {
          const selected = filters.specs[meta.key] ?? [];
          return (
            <FilterAccordion
              key={meta.key}
              title={meta.label}
              activeCount={selected.length}
            >
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                {options.map(({ value, count }) => {
                  const checked = selected.includes(value);
                  return (
                    <label
                      key={value}
                      className="flex items-center justify-between gap-2 cursor-pointer group"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSpecValue(meta.key, value)}
                          className="w-4 h-4 rounded-sm accent-light-secondary cursor-pointer shrink-0"
                        />
                        <span
                          className={`font-body text-body-md truncate transition-colors ${
                            checked
                              ? "text-light-secondary font-medium"
                              : "text-light-on-surface group-hover:text-light-secondary"
                          }`}
                        >
                          {value}
                        </span>
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                        {count}
                      </span>
                    </label>
                  );
                })}
              </div>
            </FilterAccordion>
          );
        })
      ) : (
        <div className="border-b border-light-surface-container py-3.5">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Select a category above (e.g. Laptops, Smartphones, Printers, or
            Cameras) to unlock hardware specification filters.
          </p>
        </div>
      )}

      {/* C. Brand Filter with Search-Within-Brand */}
      <FilterAccordion title="Brand" activeCount={filters.brands.length}>
        <div className="flex flex-col gap-3">
          <div className="relative flex items-center">
            <Search
              className="w-3.5 h-3.5 text-light-outline absolute left-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              placeholder="Filter brands..."
              aria-label="Search within brands"
              className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-low pl-8 pr-7 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-secondary focus:outline-none"
            />
            {brandSearch && (
              <button
                type="button"
                onClick={() => setBrandSearch("")}
                aria-label="Clear brand filter search"
                className="absolute right-2 text-light-on-surface-variant hover:text-light-on-surface"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
            {brandOptions.length > 0 ? (
              brandOptions.map(({ brand, count }) => {
                const checked = filters.brands.includes(brand);
                return (
                  <label
                    key={brand}
                    className="flex items-center justify-between gap-2 cursor-pointer group"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBrand(brand)}
                        className="w-4 h-4 rounded-sm accent-light-secondary cursor-pointer shrink-0"
                      />
                      <span
                        className={`font-body text-body-md truncate transition-colors ${
                          checked
                            ? "text-light-secondary font-medium"
                            : "text-light-on-surface group-hover:text-light-secondary"
                        }`}
                      >
                        {brand}
                      </span>
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                      {count}
                    </span>
                  </label>
                );
              })
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant py-1">
                No brands match &ldquo;{brandSearch}&rdquo;.
              </p>
            )}
          </div>
        </div>
      </FilterAccordion>

      {/* D. Availability Filter */}
      <FilterAccordion
        title="Availability"
        activeCount={filters.availability.length}
      >
        <div className="flex flex-col gap-2">
          {AVAILABILITY_OPTIONS.map((av) => {
            const checked = filters.availability.includes(av);
            const count = availabilityCounts[av] ?? 0;
            return (
              <label
                key={av}
                className="flex items-center justify-between gap-2 cursor-pointer group"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAvailability(av)}
                    className="w-4 h-4 rounded-sm accent-light-secondary cursor-pointer shrink-0"
                  />
                  <span
                    className={`font-body text-body-md truncate transition-colors ${
                      checked
                        ? "text-light-secondary font-medium"
                        : "text-light-on-surface group-hover:text-light-secondary"
                    }`}
                  >
                    {av}
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </FilterAccordion>

      {/* E. Condition Filter */}
      <FilterAccordion
        title="Condition"
        activeCount={filters.conditions.length}
      >
        <div className="flex flex-col gap-2">
          {CONDITION_OPTIONS.map((cond) => {
            const checked = filters.conditions.includes(cond);
            const count = conditionCounts[cond] ?? 0;
            return (
              <label
                key={cond}
                className="flex items-center justify-between gap-2 cursor-pointer group"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCondition(cond)}
                    className="w-4 h-4 rounded-sm accent-light-secondary cursor-pointer shrink-0"
                  />
                  <span
                    className={`font-body text-body-md truncate transition-colors ${
                      checked
                        ? "text-light-secondary font-medium"
                        : "text-light-on-surface group-hover:text-light-secondary"
                    }`}
                  >
                    {cond}
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </FilterAccordion>
    </div>
  );
}
