import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { getCatalogPageData } from "@/lib/services/products/productService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Products | Gadaa Global Technologies",
  description:
    "Explore the complete Gadaa Global Technologies sample electronics catalog — smartphones, laptops, desktops, tablets, printers, cameras, and accessories with multi-facet filtering and ETB pricing.",
};

function CatalogFallback() {
  return (
    <div className="max-w-[1360px] mx-auto w-full px-4 md:px-6 py-8">
      <div className="h-8 w-48 rounded bg-light-surface-container animate-pulse mb-4" />
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-72 rounded border border-light-outline-variant bg-light-surface-container-lowest animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

export default async function AllProductsPage() {
  const { products, categories, brands } = await getCatalogPageData();

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<CatalogFallback />}>
          <CatalogExplorer
            initialProducts={products}
            categories={categories}
            brands={brands}
          />
        </Suspense>
      </main>
      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
