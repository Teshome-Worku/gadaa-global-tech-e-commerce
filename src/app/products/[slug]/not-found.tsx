import Link from "next/link";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";

export default function ProductNotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />

      <main className="flex-1 max-w-[1360px] mx-auto w-full px-4 md:px-6 py-12 sm:py-16 flex items-center justify-center">
        <section className="max-w-lg w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8 flex flex-col items-start gap-4">
          <div className="w-11 h-11 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary">
            <PackageSearch className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="font-mono text-mono-sm text-light-secondary uppercase tracking-wider">
              404 • Product Not Found
            </p>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              We couldn&apos;t find that product
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              The product link you visited may be outdated or removed from our
              sample catalog. Browse all available electronics or return to the
              storefront.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-secondary hover:bg-light-secondary-container text-light-on-secondary font-label text-label-lg transition-colors duration-state-change"
            >
              <span>Browse All Products</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-primary font-label text-label-lg transition-colors duration-state-change"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Return to Homepage</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
