import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Store,
} from "lucide-react";
import { STORE_INFO } from "@/lib/types/catalog";
import { getHomepageData } from "@/lib/services/products/productService";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProductCard } from "@/components/ProductCard";
import { HomeShowcaseSection } from "@/components/HomeShowcaseSection";
import { ToastNotification } from "@/components/ToastNotification";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { categories, popularProducts, showcaseProducts } =
    await getHomepageData();

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />

      <main className="flex-1 flex flex-col gap-8 md:gap-12 pb-8 md:pb-14">
        {/* Hero Section (Stitch Deep Navy Banner + Genuine Gadaa Showroom Display) */}
        <section
          aria-labelledby="hero-heading"
          className="bg-light-primary text-light-on-primary border-b border-light-primary-container"
        >
          <div className="max-w-[1360px] mx-auto px-4 md:px-6 py-6 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Hero Text & CTAs */}
            <div className="lg:col-span-7 flex flex-col gap-4 md:gap-5">
              <span className="inline-flex self-start items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-primary-container border border-light-outline text-light-on-primary-container font-label text-label-sm">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{STORE_INFO.city}</span>
              </span>

              <h1
                id="hero-heading"
                className="font-display text-display-lg-mobile md:text-display-lg text-light-on-primary text-balance max-w-xl"
              >
                Precision Tech for Work &amp; Life
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-light-on-primary-container max-w-xl">
                Smartphones, laptops, desktop computers, tablets, printers,
                cameras, and accessories from trusted brands — available at our
                Bole showroom in Addis Ababa.
              </p>

              {/* Mobile Hero Image Placement matching Stitch 11.1 */}
              <div className="lg:hidden relative w-full aspect-[16/10] rounded border border-light-primary-container overflow-hidden bg-light-primary-container">
                <Image
                  src="/images/gadaa-laptops.png"
                  alt="Convertible laptops and smartphones displayed inside Gadaa Global Technologies showroom"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover object-[center_62%]"
                />
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <a
                  href="#popular"
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 md:px-5 rounded bg-light-secondary-container text-light-on-secondary-container hover:bg-light-secondary font-label text-label-md md:text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  <span>Explore Products</span>
                  <ArrowRight
                    className="hidden sm:inline w-4 h-4"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={STORE_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 md:px-5 rounded bg-success text-on-success hover:opacity-95 font-label text-label-md md:text-label-lg transition-opacity duration-state-change ease-state-change"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span className="sm:hidden">WhatsApp</span>
                  <span className="hidden sm:inline">Inquire on WhatsApp</span>
                </a>
              </div>

              {/* Desktop Key Store Facts Bar */}
              <dl className="hidden md:grid grid-cols-3 gap-4 pt-4 mt-2 border-t border-light-primary-container max-w-xl">
                <div>
                  <dt className="font-body text-body-sm text-light-on-primary-container">
                    Catalog Selection
                  </dt>
                  <dd className="font-mono text-title-lg text-light-on-primary tabular-nums">
                    {STORE_INFO.totalCatalogCount} Items
                  </dd>
                </div>
                <div>
                  <dt className="font-body text-body-sm text-light-on-primary-container">
                    Hardware Departments
                  </dt>
                  <dd className="font-mono text-title-lg text-light-on-primary tabular-nums">
                    {categories.length} Categories
                  </dd>
                </div>
                <div>
                  <dt className="font-body text-body-sm text-light-on-primary-container">
                    Bole Pickup &amp; Desk
                  </dt>
                  <dd className="font-mono text-title-lg text-light-on-primary tabular-nums">
                    Oromia Bldg
                  </dd>
                </div>
              </dl>
            </div>

            {/* Desktop Hero Showroom Showcase */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="relative rounded border border-light-outline/40 bg-light-primary-container overflow-hidden">
                <div className="relative aspect-[4/4] max-h-[420px] w-full">
                  <Image
                    src="/images/gadaa-laptops.png"
                    alt="Gadaa Global Technologies interior display featuring convertible laptops, smartphones, and accessories"
                    fill
                    priority
                    sizes="(min-width: 1024px) 520px, 100vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="px-4 py-3 bg-light-primary-container border-t border-light-outline/30 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-headline text-title-sm text-light-on-primary">
                      Gadaa Bole Showroom Floor
                    </p>
                    <p className="font-body text-body-sm text-light-on-primary-container">
                      Laptops, Smartphones &amp; Accessories Display
                    </p>
                  </div>
                  <Link
                    href="/products"
                    className="font-label text-label-md text-light-on-primary-container hover:text-light-on-primary inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Browse</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Discovery Section */}
        <section
          aria-labelledby="categories-heading"
          className="max-w-[1360px] mx-auto w-full px-4 md:px-6 flex flex-col gap-3 md:gap-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h2
                id="categories-heading"
                className="font-headline text-title-lg md:text-headline-md text-light-on-surface"
              >
                Categories
              </h2>
              <p className="hidden md:block font-body text-body-md text-light-on-surface-variant">
                Explore hardware departments stocked for personal and office
                workloads.
              </p>
            </div>
            <Link
              href="/products"
              className="font-label text-label-md md:text-label-lg text-light-secondary hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span className="md:hidden">
                All {STORE_INFO.totalCatalogCount}
              </span>
              <span className="hidden md:inline">
                All {STORE_INFO.totalCatalogCount} Products
              </span>
              <ArrowRight
                className="hidden md:inline w-4 h-4"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Mobile Horizontal Scroll Pills matching Stitch 11.1 */}
          <div className="flex md:hidden items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                className="shrink-0 flex items-center gap-2 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-secondary transition-colors duration-state-change"
              >
                <CategoryIcon
                  name={category.iconName}
                  className="w-[18px] h-[18px] text-light-secondary"
                />
                <span className="font-label text-label-md text-light-on-surface">
                  {category.shortName}
                </span>
              </Link>
            ))}
          </div>

          {/* Desktop & Tablet Category Grid (Stitch card-interactive) */}
          <div className="hidden md:grid grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                className="flex flex-col items-center text-center gap-3 rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 hover:border-light-secondary hover:shadow-card transition-all duration-state-change ease-state-change group"
              >
                <div className="w-14 h-14 rounded-full bg-light-surface-container-low group-hover:bg-light-on-primary-container/40 flex items-center justify-center text-light-primary group-hover:text-light-secondary transition-colors duration-state-change">
                  <CategoryIcon
                    name={category.iconName}
                    className="w-7 h-7"
                  />
                </div>
                <div className="flex flex-col gap-0.5">
                  <h3 className="font-headline text-title-sm text-light-on-surface">
                    {category.name}
                  </h3>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {category.count} items
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular Products Section */}
        <section
          id="popular"
          aria-labelledby="popular-heading"
          className="max-w-[1360px] mx-auto w-full px-4 md:px-6 flex flex-col gap-3 md:gap-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h2
                id="popular-heading"
                className="font-headline text-title-lg md:text-headline-md text-light-on-surface"
              >
                Popular Products
              </h2>
              <p className="hidden md:block font-body text-body-md text-light-on-surface-variant">
                Featured smartphones, laptops, and office printers with clear ETB
                pricing.
              </p>
            </div>
            <Link
              href="/products"
              className="font-label text-label-md md:text-label-lg text-light-secondary hover:underline shrink-0"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} compactMobile />
            ))}
          </div>

          <div className="pt-1 flex justify-center md:justify-start">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 w-full md:w-auto py-2.5 px-5 rounded border border-light-secondary text-light-secondary font-label text-label-md md:text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span>
                Browse All {STORE_INFO.totalCatalogCount} Products
              </span>
              <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Department Hardware Highlights (Interactive Filter Chips + All Categories) */}
        <HomeShowcaseSection products={showcaseProducts} />

        {/* Store Standards / Service Pillars */}
        <section
          aria-labelledby="services-heading"
          className="max-w-[1360px] mx-auto w-full px-4 md:px-6"
        >
          <h2 id="services-heading" className="sr-only">
            Why Shop at Gadaa Global Technologies
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-secondary shrink-0">
                <Store className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Bole Showroom Inspection
                </h3>
                <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
                  Pick up in person or inspect hardware configurations directly
                  at Oromia Building, Ground Floor.
                </p>
              </div>
            </article>

            <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-secondary shrink-0">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Transparent ETB Pricing
                </h3>
                <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
                  Scannable specifications and Ethiopian Birr pricing across all
                  departments, confirmed before order.
                </p>
              </div>
            </article>

            <article className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-secondary shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Direct Hardware Consultation
                </h3>
                <p className="font-body text-body-sm md:text-body-md text-light-on-surface-variant">
                  Speak directly with our Bole sales desk by phone or WhatsApp
                  for stock checks and quotes.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Visit Our Bole Showroom Section (Genuine Storefront Photo) */}
        <section
          id="bole-showroom"
          aria-labelledby="showroom-heading"
          className="max-w-[1360px] mx-auto w-full px-4 md:px-6"
        >
          <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden grid grid-cols-1 md:grid-cols-12">
            {/* Genuine Storefront Photograph */}
            <div className="md:col-span-5 relative aspect-[16/10] md:aspect-auto md:min-h-[340px] bg-light-surface-container-low border-b md:border-b-0 md:border-r border-light-outline-variant">
              <Image
                src="/images/gadaa-storefront.png"
                alt="Gadaa Global Technologies storefront entrance at Bole, Oromia Building, Addis Ababa"
                fill
                sizes="(max-width: 768px) 100vw, 42vw"
                className="object-cover object-top"
              />
            </div>

            {/* Showroom Information & Direct Inquiry CTAs */}
            <div className="md:col-span-7 p-5 md:p-8 flex flex-col justify-center gap-4">
              <div className="flex flex-col gap-2">
                <span className="inline-flex self-start items-center px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-secondary">
                  Bole Flagship Storefront
                </span>
                <h2
                  id="showroom-heading"
                  className="font-headline text-title-lg md:text-headline-md text-light-on-surface"
                >
                  Visit Our Bole Showroom
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-xl">
                  In-store pickup and direct hardware consultation available.
                  Browse laptops, smartphones, printers, and accessories in
                  person or verify current availability with our Addis Ababa
                  team.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
                <div className="rounded-sm bg-light-surface-container-low border border-light-surface-container p-3.5 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Location
                  </span>
                  <span className="font-body text-body-md text-light-on-surface flex items-start gap-1.5">
                    <MapPin
                      className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{STORE_INFO.address}</span>
                  </span>
                </div>

                <div className="rounded-sm bg-light-surface-container-low border border-light-surface-container p-3.5 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    Direct Phone Lines
                  </span>
                  <span className="font-mono text-mono-sm xl:text-mono-md text-light-primary tabular-nums flex items-center gap-1.5 whitespace-nowrap">
                    <Phone
                      className="w-4 h-4 text-light-secondary shrink-0"
                      aria-hidden="true"
                    />
                    <span>{STORE_INFO.phoneDisplay}</span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={STORE_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-success text-on-success hover:opacity-95 font-label text-label-lg transition-opacity duration-state-change"
                >
                  <MessageCircle className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>Inquire on WhatsApp</span>
                </a>

                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low hover:border-light-primary font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>Contact &amp; Support</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
