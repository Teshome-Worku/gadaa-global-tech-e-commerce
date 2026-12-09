"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Home, Info } from "lucide-react";
import {
  STORE_INFO,
  type CatalogCategoryMeta,
  type CatalogProduct,
} from "@/lib/types/catalog";
import {
  INITIAL_FILTER_STATE,
  buildActiveFilterChips,
  filterProducts,
  normalizeCategoryQuery,
  sortProducts,
  type ActiveFilterChip,
  type FilterState,
  type SortOption,
  type ViewMode,
} from "@/lib/productFilters";
import { ProductCard } from "@/components/ProductCard";
import { ProductFilters } from "./ProductFilters";
import { ProductToolbar } from "./ProductToolbar";
import { ProductListItem } from "./ProductListItem";
import { Pagination } from "./Pagination";
import { EmptySearchResults } from "./EmptySearchResults";
import { MobileFilterDrawer } from "./MobileFilterDrawer";

const OPEN_FILTERS_PAGE_SIZE = 12;
const COLLAPSED_FILTERS_PAGE_SIZE = 15;

interface CatalogExplorerProps {
  initialProducts: CatalogProduct[];
  categories: CatalogCategoryMeta[];
  brands: string[];
}

export function CatalogExplorer({
  initialProducts,
  categories,
  brands,
}: CatalogExplorerProps) {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category");
  const urlQuery = searchParams.get("q");

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...INITIAL_FILTER_STATE,
    categories: normalizeCategoryQuery(urlCategory),
    search: urlQuery ?? "",
  }));
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const catalogTopRef = useRef<HTMLDivElement>(null);

  // Sync whenever external navigation clicks a category or header search
  useEffect(() => {
    const nextCats = normalizeCategoryQuery(urlCategory);
    const nextSearch = urlQuery ?? "";
    setFilters((prev) => ({
      ...prev,
      categories: nextCats.length > 0 ? nextCats : [],
      search: nextSearch,
      specs: nextCats.length > 0 ? prev.specs : {},
    }));
    setCurrentPage(1);
  }, [urlCategory, urlQuery]);

  const filteredAndSorted = useMemo(() => {
    const filtered = filterProducts(initialProducts, filters);
    return sortProducts(filtered, sortBy);
  }, [initialProducts, filters, sortBy]);

  const totalMatching = filteredAndSorted.length;
  const pageSize = desktopFiltersOpen
    ? OPEN_FILTERS_PAGE_SIZE
    : COLLAPSED_FILTERS_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(totalMatching / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, pageSize, safePage]);

  const showingFrom =
    totalMatching === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = Math.min(safePage * pageSize, totalMatching);

  const activeChips = useMemo(
    () => buildActiveFilterChips(filters),
    [filters]
  );

  function updateFilters(updater: (prev: FilterState) => FilterState) {
    setFilters(updater);
    setCurrentPage(1);
  }

  function handleClearAll() {
    setFilters(INITIAL_FILTER_STATE);
    setCurrentPage(1);
  }

  function handleRemoveChip(chip: ActiveFilterChip) {
    setFilters((prev) => chip.onRemove(prev));
    setCurrentPage(1);
  }

  function handlePageChange(page: number) {
    setCurrentPage(page);
    catalogTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toggleDesktopFilters() {
    setDesktopFiltersOpen((open) => !open);
    setCurrentPage(1);
  }

  return (
    <div className="max-w-[1360px] mx-auto w-full px-4 md:px-6 py-5 md:py-8 flex flex-col gap-5 md:gap-6">
      {/* Page Introduction: Breadcrumb + Title + Description + Count */}
      <section aria-labelledby="all-products-heading" className="flex flex-col gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm text-light-on-surface-variant">
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-light-secondary transition-colors"
          >
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-light-outline" aria-hidden="true" />
          <span className="font-label text-label-md text-light-on-surface">
            All Products
          </span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <div className="flex items-center gap-3 flex-wrap">
              <h1
                id="all-products-heading"
                className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
              >
                All Products
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant font-mono text-mono-sm text-light-primary tabular-nums">
                {totalMatching} / {initialProducts.length} matching products
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Browse smartphones, laptops, desktops, tablets, office printers,
              cameras, and accessories from Gadaa Global Technologies.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-sm bg-light-surface-container-low border border-light-outline-variant/80 text-body-sm text-light-on-surface-variant shrink-0">
            <Info className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
            <span>
              Prices and availability may change. Contact the Bole team for current details at{" "}
              <a
                href={STORE_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-light-secondary hover:underline"
              >
                Bole Desk
              </a>
            </span>
          </div>
        </div>
      </section>

      {/* Main Two-Column Catalog Layout */}
      <div
        ref={catalogTopRef}
        className="flex flex-col lg:flex-row items-start gap-6 scroll-mt-[calc(var(--site-header-height)+12px)]"
      >
        {/* Desktop filter sidebar can be collapsed to give the product grid more room. */}
        {desktopFiltersOpen && (
          <aside
            aria-label="Product filters"
            className="hidden lg:block w-[272px] shrink-0 rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 lg:sticky lg:top-[calc(var(--site-header-height)+12px)] lg:max-h-[calc(100vh-var(--site-header-height)-24px)] lg:overflow-y-auto lg:overscroll-contain catalog-sidebar-scroll"
          >
            <ProductFilters
              products={initialProducts}
              categories={categories}
              brands={brands}
              filters={filters}
              activeFilterCount={activeChips.length}
              onChange={updateFilters}
              onClearAll={handleClearAll}
              onClose={() => {
                setDesktopFiltersOpen(false);
                setCurrentPage(1);
              }}
            />
          </aside>
        )}

        {/* RIGHT PRODUCT WORKSPACE */}
        <div className="flex-1 min-w-0 w-full flex flex-col">
          {/* Sticky Search, Sort & View Toolbar right below Header */}
          <div className="sticky top-[var(--site-header-height)] z-20 bg-light-surface pt-3 pb-4 -mt-3">
            <ProductToolbar
              searchQuery={filters.search}
              onSearchChange={(val) =>
                updateFilters((prev) => ({ ...prev, search: val }))
              }
              sortBy={sortBy}
              onSortChange={setSortBy}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              totalMatching={totalMatching}
              showingFrom={showingFrom}
              showingTo={showingTo}
              activeFilterCount={activeChips.length}
              activeChips={activeChips}
              onRemoveChip={handleRemoveChip}
              onClearAll={handleClearAll}
              onOpenMobileFilters={() => setMobileFiltersOpen(true)}
              desktopFiltersOpen={desktopFiltersOpen}
              onToggleDesktopFilters={toggleDesktopFilters}
            />
          </div>

          {paginatedProducts.length === 0 ? (
            <EmptySearchResults
              searchQuery={filters.search}
              onClearFilters={handleClearAll}
            />
          ) : viewMode === "grid" ? (
            <div
              className={`grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 items-stretch ${
                desktopFiltersOpen ? "xl:grid-cols-4" : "xl:grid-cols-5"
              }`}
            >
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  compactMobile
                  showCatalogExtras
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {paginatedProducts.map((product) => (
                <ProductListItem key={product.id} product={product} />
              ))}
            </div>
          )}

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      {/* Mobile Touch Filter Drawer */}
      <MobileFilterDrawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        products={initialProducts}
        categories={categories}
        brands={brands}
        filters={filters}
        activeFilterCount={activeChips.length}
        matchingCount={totalMatching}
        onChange={updateFilters}
        onClearAll={handleClearAll}
      />
    </div>
  );
}
