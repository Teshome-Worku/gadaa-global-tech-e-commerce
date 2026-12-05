"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { type CategorySlug, type Product } from "@/data/catalog";
import { ProductCard } from "./ProductCard";

type FilterTab = {
  id: "all" | "computing" | "mobile" | "imaging-print" | "accessories";
  label: string;
  categories: CategorySlug[];
};

const FILTER_TABS: FilterTab[] = [
  {
    id: "all",
    label: "All Departments",
    categories: [
      "smartphones",
      "computers-laptops",
      "tablets",
      "printers",
      "cameras",
      "accessories",
    ],
  },
  {
    id: "computing",
    label: "Laptops & Desktops",
    categories: ["computers-laptops"],
  },
  {
    id: "mobile",
    label: "Smartphones & Tablets",
    categories: ["smartphones", "tablets"],
  },
  {
    id: "imaging-print",
    label: "Printers & Cameras",
    categories: ["printers", "cameras"],
  },
  {
    id: "accessories",
    label: "Accessories",
    categories: ["accessories"],
  },
];

interface HomeShowcaseSectionProps {
  products: Product[];
}

export function HomeShowcaseSection({ products }: HomeShowcaseSectionProps) {
  const [activeTab, setActiveTab] = useState<FilterTab["id"]>("all");

  const visibleProducts = useMemo(() => {
    const current = FILTER_TABS.find((t) => t.id === activeTab) ?? FILTER_TABS[0];
    if (activeTab === "all") {
      return products.filter((p) => !p.isPopular).slice(0, 8);
    }
    return products.filter((p) => current.categories.includes(p.category));
  }, [activeTab, products]);

  return (
    <section
      aria-labelledby="department-highlights-heading"
      className="max-w-[1360px] mx-auto w-full px-4 md:px-6 flex flex-col gap-5"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2
            id="department-highlights-heading"
            className="font-headline text-title-lg md:text-headline-md text-light-on-surface"
          >
            Hardware Highlights Across Departments
          </h2>
          <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
            Workstations, tablets, office printers, cameras, and essential
            peripherals.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 font-label text-label-md md:text-label-lg text-light-secondary hover:underline shrink-0"
        >
          <span>Full Catalog</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Stitch Filter Chips */}
      <div
        role="tablist"
        aria-label="Filter hardware highlights by department"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {FILTER_TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 inline-flex items-center px-3.5 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change ease-state-change ${
                selected
                  ? "border-light-secondary bg-light-secondary text-light-on-secondary"
                  : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} compactMobile />
        ))}
      </div>
    </section>
  );
}
