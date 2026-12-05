import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CatalogCategorySlug, CatalogProduct } from "@/lib/types/catalog";
import { ProductCard } from "@/components/ProductCard";

interface RecommendedProductsProps {
  products: CatalogProduct[];
  category: CatalogCategorySlug;
  categoryLabel: string;
}

export function RecommendedProducts({
  products,
  category,
  categoryLabel,
}: RecommendedProductsProps) {
  if (products.length === 0) return null;

  return (
    <section
      aria-labelledby="recommended-products-heading"
      className="pt-8 md:pt-10 border-t border-light-outline-variant"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
            Matched For Your Setup
          </p>
          <h2
            id="recommended-products-heading"
            className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface mt-0.5"
          >
            You May Also Like
          </h2>
        </div>

        <Link
          href={`/products?category=${category}`}
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary hover:text-light-secondary-container transition-colors duration-state-change"
        >
          <span>More {categoryLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {products.map((item) => (
          <ProductCard key={item.id} product={item} showCatalogExtras />
        ))}
      </div>
    </section>
  );
}
