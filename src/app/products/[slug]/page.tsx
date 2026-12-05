import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";
import { ProductBreadcrumbs } from "@/components/product/ProductBreadcrumbs";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchaseActions } from "@/components/product/ProductPurchaseActions";
import { ProductTabs } from "@/components/product/ProductTabs";
import { RecommendedProducts } from "@/components/product/RecommendedProducts";
import { formatEtb } from "@/lib/types/catalog";
import {
  getProductDetailWithRecommendations,
  getProductSlugsForStaticParams,
} from "@/lib/services/products/productService";

export const revalidate = 60;
export const dynamicParams = true;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getProductSlugsForStaticParams();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProductDetailWithRecommendations(slug);

  if (!detail) {
    return {
      title: "Product Not Found | Gadaa Global Technologies",
      description:
        "The requested product could not be found in the Gadaa Global Technologies catalog.",
    };
  }

  const { product } = detail;

  return {
    title: `${product.name} | Gadaa Global Technologies`,
    description: `${product.name} (${product.sku}) — ${product.shortSpecifications}. Listed at ${formatEtb(
      product.price
    )} at Gadaa Global Technologies, Addis Ababa.`,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const detail = await getProductDetailWithRecommendations(slug);

  if (!detail) {
    notFound();
  }

  const { product, recommended } = detail;

  const hasDiscount =
    typeof product.originalPrice === "number" &&
    product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.originalPrice! - product.price) / product.originalPrice!) *
          100
      )
    : 0;

  const statusPillClass =
    product.availability === "In Stock"
      ? "bg-success-container text-on-success-container"
      : product.availability === "Out of Stock"
      ? "bg-light-error-container text-light-on-error-container"
      : "bg-warning-container text-on-warning-container";

  const quickSpecChips = product.shortSpecifications
    .split("•")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />

      <main className="flex-1 max-w-[1360px] mx-auto w-full px-4 md:px-6 py-5 sm:py-8 flex flex-col gap-8">
        <ProductBreadcrumbs
          category={product.category}
          categoryLabel={product.categoryLabel}
          productName={product.shortName}
        />

        {/* Primary Showcase: Gallery + Product Info & Purchase Controls */}
        <section
          aria-label="Product summary and purchase actions"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
        >
          {/* Left Column: Multi-Angle Interactive Gallery */}
          <div className="lg:col-span-6 xl:col-span-7">
            <ProductGallery
              productName={product.name}
              primaryImage={product.image}
              primaryAlt={product.imageAlt}
              additionalImages={product.additionalImages}
            />
          </div>

          {/* Right Column: Info, ETB Pricing & Purchase Controls */}
          <div className="lg:col-span-6 xl:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5">
            {/* Brand, Category & Status Header */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/products?category=${product.category}`}
                  className="font-label text-label-sm uppercase tracking-wider text-light-secondary hover:underline"
                >
                  {product.categoryLabel}
                </Link>
                <span aria-hidden="true" className="text-light-outline">
                  •
                </span>
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  {product.brand}
                </span>
              </div>

              <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                SKU: {product.sku}
              </span>
            </div>

            {/* Product Title & Condition/Stock Badges */}
            <div className="flex flex-col gap-2.5">
              <h1 className="font-display text-headline-md sm:text-headline-lg text-light-on-surface">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusPillClass}`}
                >
                  {product.availability}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant">
                  {product.condition}
                </span>
              </div>
            </div>

            {/* ETB Price Block */}
            <div className="py-3.5 border-y border-light-surface-container flex flex-wrap items-baseline gap-3">
              <span className="font-display text-2xl sm:text-3xl font-bold text-light-on-surface tabular-nums">
                {formatEtb(product.price)}
              </span>

              {hasDiscount && (
                <>
                  <span className="font-mono text-mono-md text-light-outline line-through tabular-nums">
                    {formatEtb(product.originalPrice!)}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-light-error-container text-light-on-error-container font-label text-label-sm tabular-nums">
                    -{discountPct}%
                  </span>
                </>
              )}
            </div>

            {/* Short Description & Key Spec Pills */}
            <div className="flex flex-col gap-3">
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                {product.description}
              </p>

              {quickSpecChips.length > 0 && (
                <ul
                  aria-label="Key hardware highlights"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {quickSpecChips.map((chip) => (
                    <li
                      key={chip}
                      className="px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-surface-container font-label text-label-sm text-light-on-surface"
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Quantity, Cart, Buy Now, Wishlist & WhatsApp Inquiry */}
            <ProductPurchaseActions product={product} />
          </div>
        </section>

        {/* Tabs: Overview, Technical Specs, Details, Delivery & Pickup */}
        <ProductTabs product={product} />

        {/* Cross-Category / Same-Category Recommendations */}
        <RecommendedProducts
          products={recommended}
          category={product.category}
          categoryLabel={product.categoryLabel}
        />
      </main>

      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
