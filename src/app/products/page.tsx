import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { CatalogContentSkeleton } from "@/components/skeletons/StoreSkeletons";
import { getCatalogPageData } from "@/lib/services/products/productService";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Products | Gadaa Global Technologies",
  description:
    "Explore the complete Gadaa Global Technologies sample electronics catalog — smartphones, laptops, desktops, tablets, printers, cameras, and accessories with multi-facet filtering and ETB pricing.",
};

export default async function AllProductsPage() {
  const { products, categories, brands } = await getCatalogPageData();

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<CatalogContentSkeleton />}>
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
