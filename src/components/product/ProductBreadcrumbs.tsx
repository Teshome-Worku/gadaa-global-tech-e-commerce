import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import type { CatalogCategorySlug } from "@/lib/types/catalog";

interface ProductBreadcrumbsProps {
  category: CatalogCategorySlug;
  categoryLabel: string;
  productName: string;
}

export function ProductBreadcrumbs({
  category,
  categoryLabel,
  productName,
}: ProductBreadcrumbsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-light-surface-container">
      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex flex-wrap items-center gap-1.5 font-label text-label-sm sm:text-label-md text-light-on-surface-variant">
          <li>
            <Link
              href="/"
              className="hover:text-light-secondary transition-colors duration-state-change"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true" className="text-light-outline">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li>
            <Link
              href="/products"
              className="hover:text-light-secondary transition-colors duration-state-change"
            >
              All Products
            </Link>
          </li>
          <li aria-hidden="true" className="text-light-outline">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li>
            <Link
              href={`/products?category=${category}`}
              className="hover:text-light-secondary transition-colors duration-state-change"
            >
              {categoryLabel}
            </Link>
          </li>
          <li aria-hidden="true" className="text-light-outline">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li
            aria-current="page"
            className="text-light-on-surface font-semibold truncate max-w-[200px] sm:max-w-[320px]"
            title={productName}
          >
            {productName}
          </li>
        </ol>
      </nav>

      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:text-light-secondary-container transition-colors duration-state-change shrink-0"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Back to Products</span>
      </Link>
    </div>
  );
}
