import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

export function ProductCardSkeleton({
  compactMobile = false,
}: {
  compactMobile?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="h-full flex flex-col justify-between rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 sm:p-4 animate-pulse"
    >
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <div
          className={`w-full ${
            compactMobile ? "aspect-square sm:aspect-[4/3]" : "aspect-[4/3]"
          } rounded-sm bg-light-surface-container`}
        />
        <div className="flex items-center justify-between gap-2">
          <div className="h-3.5 w-16 rounded bg-light-surface-container" />
          <div className="h-4 w-16 rounded-full bg-light-surface-container" />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="h-4 w-4/5 rounded bg-light-surface-container" />
          <div className="hidden sm:block h-3 w-3/5 rounded bg-light-surface-container-low" />
        </div>
      </div>

      <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-light-surface-container flex flex-col gap-2.5">
        <div className="h-5 w-28 rounded bg-light-surface-container" />
        <div className="flex items-center gap-2">
          <div className="h-9 flex-1 rounded bg-light-surface-container" />
          <div className="hidden sm:block h-9 w-16 rounded bg-light-surface-container-low" />
        </div>
      </div>
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <PageShell>
      <div
        aria-busy="true"
        aria-label="Loading Gadaa Global Technologies storefront"
        className="flex flex-col gap-8 md:gap-12 pb-8 md:pb-14"
      >
        {/* Hero Skeleton */}
        <section className="bg-light-primary border-b border-light-primary-container">
          <div className="max-w-[1360px] mx-auto px-4 md:px-6 py-6 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center animate-pulse">
            <div className="lg:col-span-7 flex flex-col gap-4 md:gap-5">
              <div className="h-6 w-36 rounded-full bg-light-primary-container" />
              <div className="h-10 md:h-12 w-3/4 rounded bg-light-primary-container" />
              <div className="h-4 w-full max-w-xl rounded bg-light-primary-container" />
              <div className="h-4 w-2/3 max-w-md rounded bg-light-primary-container" />
              <div className="lg:hidden w-full aspect-[16/10] rounded bg-light-primary-container" />
              <div className="flex items-center gap-3 pt-1">
                <div className="h-11 w-40 rounded bg-light-secondary/60" />
                <div className="h-11 w-44 rounded bg-light-primary-container" />
              </div>
            </div>
            <div className="hidden lg:block lg:col-span-5 aspect-[4/3] rounded bg-light-primary-container" />
          </div>
        </section>

        {/* Categories Strip Skeleton */}
        <section className="max-w-[1360px] mx-auto w-full px-4 md:px-6 flex flex-col gap-4 animate-pulse">
          <div className="h-7 w-52 rounded bg-light-surface-container" />
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 rounded border border-light-outline-variant bg-light-surface-container-lowest"
              />
            ))}
          </div>
        </section>

        {/* Popular Products Grid Skeleton */}
        <section className="max-w-[1360px] mx-auto w-full px-4 md:px-6 flex flex-col gap-5">
          <div className="flex items-center justify-between animate-pulse">
            <div className="h-7 w-56 rounded bg-light-surface-container" />
            <div className="h-5 w-24 rounded bg-light-surface-container" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} compactMobile />
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}

export function CatalogContentSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading product catalog"
      className="max-w-[1360px] mx-auto w-full px-4 md:px-6 py-5 md:py-8 flex flex-col gap-5 md:gap-6"
    >
      {/* Breadcrumb & Heading */}
      <div className="flex flex-col gap-3 pb-4 border-b border-light-outline-variant animate-pulse">
        <div className="h-4 w-36 rounded bg-light-surface-container" />
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="flex flex-col gap-2">
            <div className="h-8 w-52 rounded bg-light-surface-container" />
            <div className="h-4 w-80 max-w-full rounded bg-light-surface-container-low" />
          </div>
          <div className="h-9 w-64 rounded bg-light-surface-container-low" />
        </div>
      </div>

      {/* Filter Sidebar + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-4 rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 animate-pulse">
          <div className="h-6 w-28 rounded bg-light-surface-container" />
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="pt-3 border-t border-light-surface-container flex flex-col gap-2"
            >
              <div className="h-4 w-24 rounded bg-light-surface-container" />
              <div className="h-3.5 w-3/4 rounded bg-light-surface-container-low" />
              <div className="h-3.5 w-2/3 rounded bg-light-surface-container-low" />
              <div className="h-3.5 w-1/2 rounded bg-light-surface-container-low" />
            </div>
          ))}
        </aside>

        <div className="lg:col-span-9 flex flex-col gap-4">
          {/* Toolbar Skeleton */}
          <div className="h-12 rounded border border-light-outline-variant bg-light-surface-container-lowest px-4 flex items-center justify-between animate-pulse">
            <div className="h-4 w-36 rounded bg-light-surface-container" />
            <div className="h-8 w-44 rounded bg-light-surface-container-low" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 items-stretch">
            {Array.from({ length: 9 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} compactMobile />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CatalogPageSkeleton() {
  return (
    <PageShell>
      <CatalogContentSkeleton />
    </PageShell>
  );
}

export function ProductDetailSkeleton() {
  return (
    <PageShell>
      <div
        aria-busy="true"
        aria-label="Loading product details"
        className="max-w-[1360px] mx-auto w-full px-4 md:px-6 py-5 sm:py-8 flex flex-col gap-8"
      >
        <div className="h-4 w-60 rounded bg-light-surface-container animate-pulse" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Gallery Skeleton */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col gap-3 animate-pulse">
            <div className="aspect-[4/3] w-full rounded border border-light-outline-variant bg-light-surface-container-lowest" />
            <div className="flex items-center gap-2.5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="w-20 h-16 sm:w-24 sm:h-[72px] rounded-sm border border-light-outline-variant bg-light-surface-container-lowest"
                />
              ))}
            </div>
          </div>

          {/* Right Purchase Card Skeleton */}
          <div className="lg:col-span-6 xl:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:p-6 flex flex-col gap-5 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 rounded bg-light-surface-container" />
              <div className="h-4 w-24 rounded bg-light-surface-container" />
            </div>
            <div className="flex flex-col gap-2.5">
              <div className="h-8 w-5/6 rounded bg-light-surface-container" />
              <div className="flex gap-2">
                <div className="h-6 w-20 rounded-full bg-light-surface-container" />
                <div className="h-6 w-24 rounded-full bg-light-surface-container-low" />
              </div>
            </div>
            <div className="py-3.5 border-y border-light-surface-container">
              <div className="h-9 w-40 rounded bg-light-surface-container" />
            </div>
            <div className="flex flex-col gap-2">
              <div className="h-4 w-full rounded bg-light-surface-container-low" />
              <div className="h-4 w-4/5 rounded bg-light-surface-container-low" />
              <div className="h-4 w-2/3 rounded bg-light-surface-container-low" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5 h-11 rounded bg-light-surface-container" />
              <div className="sm:col-span-4 h-11 rounded bg-light-surface-container" />
              <div className="sm:col-span-3 h-11 rounded bg-light-surface-container-low" />
            </div>
            <div className="h-11 w-full rounded bg-light-surface-container-low" />
          </div>
        </div>

        {/* Tabs Skeleton */}
        <div className="h-48 rounded border border-light-outline-variant bg-light-surface-container-lowest animate-pulse" />

        {/* Recommendations Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} compactMobile />
          ))}
        </div>
      </div>
    </PageShell>
  );
}

export function CartContentSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading shopping cart"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-pulse"
    >
      <div className="lg:col-span-8 flex flex-col gap-4">
        {Array.from({ length: 2 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col sm:flex-row gap-4"
          >
            <div className="w-full sm:w-32 aspect-[4/3] sm:aspect-square rounded-sm bg-light-surface-container shrink-0" />
            <div className="flex-1 flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <div className="h-3.5 w-16 rounded bg-light-surface-container" />
                  <div className="h-3.5 w-20 rounded bg-light-surface-container-low" />
                  <div className="h-4 w-16 rounded-full bg-light-surface-container" />
                </div>
                <div className="h-5 w-3/4 rounded bg-light-surface-container" />
                <div className="h-4 w-28 rounded bg-light-surface-container-low" />
              </div>
              <div className="pt-2 border-t border-light-surface-container flex items-center justify-between">
                <div className="h-9 w-32 rounded bg-light-surface-container" />
                <div className="flex gap-2">
                  <div className="h-8 w-16 rounded bg-light-surface-container-low" />
                  <div className="h-8 w-20 rounded bg-light-surface-container-low" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="lg:col-span-4 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4">
        <div className="h-6 w-36 rounded bg-light-surface-container" />
        <div className="flex flex-col gap-2.5 pt-2 border-t border-light-surface-container">
          <div className="h-4 w-full rounded bg-light-surface-container-low" />
          <div className="h-4 w-full rounded bg-light-surface-container-low" />
        </div>
        <div className="pt-3 border-t border-light-outline-variant flex justify-between">
          <div className="h-5 w-28 rounded bg-light-surface-container" />
          <div className="h-6 w-28 rounded bg-light-surface-container" />
        </div>
        <div className="h-11 w-full rounded bg-light-surface-container" />
        <div className="h-10 w-full rounded bg-light-surface-container-low" />
      </div>
    </div>
  );
}

export function CartPageSkeleton() {
  return (
    <PageShell>
      <div className="max-w-[1360px] mx-auto w-full px-4 md:px-6 py-5 md:py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-3 pb-4 border-b border-light-outline-variant animate-pulse">
          <div className="h-4 w-36 rounded bg-light-surface-container" />
          <div className="h-8 w-48 rounded bg-light-surface-container" />
        </div>
        <CartContentSkeleton />
      </div>
    </PageShell>
  );
}

export function WishlistContentSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading saved wishlist"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
    >
      {Array.from({ length: 4 }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function WishlistPageSkeleton() {
  return (
    <PageShell>
      <div className="max-w-[1360px] mx-auto w-full px-4 md:px-6 py-5 md:py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-3 pb-4 border-b border-light-outline-variant animate-pulse">
          <div className="h-4 w-36 rounded bg-light-surface-container" />
          <div className="h-8 w-48 rounded bg-light-surface-container" />
        </div>
        <WishlistContentSkeleton />
      </div>
    </PageShell>
  );
}

export function CheckoutContentSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading checkout"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-pulse"
    >
      <div className="lg:col-span-7 flex flex-col gap-6">
        {/* Customer Info Card */}
        <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4">
          <div className="h-6 w-52 rounded bg-light-surface-container" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 h-11 rounded bg-light-surface-container-low" />
            <div className="h-11 rounded bg-light-surface-container-low" />
            <div className="h-11 rounded bg-light-surface-container-low" />
            <div className="sm:col-span-2 h-16 rounded bg-light-surface-container-low" />
          </div>
        </div>

        {/* Fulfillment Card */}
        <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4">
          <div className="h-6 w-48 rounded bg-light-surface-container" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="h-24 rounded bg-light-surface-container-low" />
            <div className="h-24 rounded bg-light-surface-container-low" />
          </div>
        </div>

        {/* Payment & Review Card */}
        <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4">
          <div className="h-6 w-44 rounded bg-light-surface-container" />
          <div className="h-20 rounded bg-light-surface-container-low" />
          <div className="h-12 w-full rounded bg-light-surface-container" />
        </div>
      </div>

      {/* Summary Card */}
      <div className="lg:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4">
        <div className="h-6 w-40 rounded bg-light-surface-container" />
        {Array.from({ length: 2 }).map((_, idx) => (
          <div key={idx} className="flex items-start gap-3 py-2">
            <div className="w-16 h-16 rounded-sm bg-light-surface-container shrink-0" />
            <div className="flex-1 flex flex-col gap-2">
              <div className="h-4 w-3/4 rounded bg-light-surface-container" />
              <div className="h-3.5 w-24 rounded bg-light-surface-container-low" />
            </div>
            <div className="h-4 w-20 rounded bg-light-surface-container" />
          </div>
        ))}
        <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
          <div className="h-4 w-full rounded bg-light-surface-container-low" />
          <div className="h-4 w-full rounded bg-light-surface-container-low" />
        </div>
        <div className="pt-3 border-t border-light-outline-variant flex justify-between">
          <div className="h-5 w-28 rounded bg-light-surface-container" />
          <div className="h-6 w-32 rounded bg-light-surface-container" />
        </div>
      </div>
    </div>
  );
}

export function CheckoutPageSkeleton() {
  return (
    <PageShell>
      <div className="max-w-[1360px] mx-auto w-full px-4 md:px-6 py-5 md:py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-3 pb-4 border-b border-light-outline-variant animate-pulse">
          <div className="h-4 w-44 rounded bg-light-surface-container" />
          <div className="h-8 w-40 rounded bg-light-surface-container" />
        </div>
        <CheckoutContentSkeleton />
      </div>
    </PageShell>
  );
}

export function OrderConfirmationSkeleton() {
  return (
    <PageShell>
      <div
        aria-busy="true"
        aria-label="Loading order confirmation"
        className="max-w-[1160px] mx-auto w-full px-4 md:px-6 py-5 md:py-8 flex flex-col gap-6 animate-pulse"
      >
        <div className="h-4 w-40 rounded bg-light-surface-container" />

        <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 md:p-8 flex flex-col gap-5">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="flex items-start gap-3.5 flex-1">
              <div className="w-11 h-11 rounded-full bg-light-surface-container shrink-0" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-4 w-28 rounded bg-light-surface-container" />
                <div className="h-8 w-64 rounded bg-light-surface-container" />
                <div className="h-4 w-full max-w-lg rounded bg-light-surface-container-low" />
              </div>
            </div>
            <div className="w-40 h-20 rounded bg-light-surface-container-low shrink-0" />
          </div>
          <div className="flex gap-2.5 pt-2 border-t border-light-surface-container">
            <div className="h-7 w-44 rounded-full bg-light-surface-container" />
            <div className="h-7 w-44 rounded-full bg-light-surface-container-low" />
            <div className="h-7 w-36 rounded-full bg-light-surface-container-low" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-4">
            <div className="h-6 w-48 rounded bg-light-surface-container" />
            {Array.from({ length: 2 }).map((_, idx) => (
              <div key={idx} className="flex items-start gap-3.5 py-2">
                <div className="w-16 h-16 rounded-sm bg-light-surface-container shrink-0" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-4 w-2/3 rounded bg-light-surface-container" />
                  <div className="h-3.5 w-28 rounded bg-light-surface-container-low" />
                </div>
                <div className="h-4 w-24 rounded bg-light-surface-container" />
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4">
            <div className="h-6 w-48 rounded bg-light-surface-container" />
            <div className="h-4 w-2/3 rounded bg-light-surface-container-low" />
            <div className="h-4 w-1/2 rounded bg-light-surface-container-low" />
            <div className="h-10 w-full rounded bg-light-surface-container" />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
