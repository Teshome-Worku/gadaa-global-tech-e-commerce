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
  Zap,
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
  const primaryPhoneHref = `tel:+251${STORE_INFO.phones[0]
    .replace(/\D/g, "")
    .replace(/^0/, "")}`;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />

      <main className="flex-1 flex flex-col gap-8 md:gap-12 pb-8 md:pb-14">
        {/* Premium electronics hero — vertically centered to fit cleanly above the fold */}
        <section
          aria-labelledby="hero-heading"
          className="relative isolate overflow-hidden border-b border-white/10 bg-[#030b1c] text-white lg:min-h-[calc(100svh-var(--site-header-height))] lg:max-h-[760px] flex items-center"
        >
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <div className="absolute -left-40 top-[-18rem] h-[42rem] w-[42rem] rounded-full bg-blue-600/15 blur-3xl" />
            <div className="absolute right-[-8rem] top-[-12rem] h-[40rem] w-[52rem] rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_48%,rgba(19,104,255,0.22),transparent_52%)]" />
          </div>

          <div className="relative mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:grid-cols-12 lg:gap-6 lg:py-6">
            {/* Left Column — Headline, Description & CTAs */}
            <div className="relative z-10 lg:col-span-5 flex max-w-[540px] flex-col items-start gap-4 sm:gap-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/50 bg-blue-500/10 px-3.5 py-1.5 font-label text-label-sm sm:text-label-md text-blue-100 shadow-[0_0_24px_rgba(0,102,255,0.16)]">
                <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current text-blue-300" aria-hidden="true" />
                Premium Electronics Store
              </span>

              <h1
                id="hero-heading"
                className="text-balance font-display text-[2.25rem] font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[3.1rem] xl:text-[3.75rem]"
              >
                Precision Tech
                <br />
                for{" "}
                <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-blue-500 bg-clip-text italic text-transparent">
                  Work &amp; Life
                </span>
              </h1>

              <p className="max-w-[470px] font-body text-body-md leading-relaxed text-slate-300 sm:text-body-lg">
                Discover smartphones, laptops, printers and more from trusted
                technology brands &mdash; all in one place.
              </p>

              <div className="grid w-full max-w-[400px] grid-cols-2 gap-3 pt-1 sm:flex sm:w-auto sm:max-w-none sm:gap-3.5">
                <Link
                  href="/products"
                  className="inline-flex min-h-11 sm:min-h-12 items-center justify-center gap-2 rounded-full bg-[#0266FF] px-5 py-2.5 font-label text-label-md text-white shadow-[0_10px_28px_rgba(2,102,255,0.35)] transition hover:bg-[#1D74FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 sm:px-7 sm:text-label-lg"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <a
                  href={primaryPhoneHref}
                  className="inline-flex min-h-11 sm:min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/[0.04] px-5 py-2.5 font-label text-label-md text-white transition hover:border-white/70 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 sm:px-7 sm:text-label-lg"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>

            {/* Right Column — Art-Directed Product Composition */}
            <div
              role="img"
              aria-label="Laptop, smartphone, and printer electronics product showcase"
              className="relative mx-auto w-full max-w-[660px] lg:col-span-7 lg:max-w-none h-[265px] sm:h-[340px] md:h-[380px] lg:h-[clamp(350px,calc(100svh-var(--site-header-height)-56px),490px)]"
            >
              {/* Studio Backlight & Display Pedestal */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[8%] top-[6%] bottom-[16%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.34),rgba(14,165,233,0.12)_48%,transparent_74%)] blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[8%] top-[14%] h-[58%] w-[52%] rounded-full bg-sky-400/15 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[4%] left-[4%] right-[4%] h-[22%] rounded-[50%] border border-blue-300/30 bg-gradient-to-b from-blue-400/20 via-blue-900/30 to-[#020817] shadow-[0_20px_55px_rgba(0,91,255,0.28)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[14%] left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-sky-300/75 to-transparent"
              />

              {/* Laptop (Left-Center Anchor) */}
              <Image
                src="/images/products/laptops/hp-elitebook-840-g8.png"
                alt=""
                width={960}
                height={887}
                priority
                sizes="(min-width: 1024px) 460px, 65vw"
                className="pointer-events-none absolute bottom-[9%] left-[1%] sm:left-[2%] z-10 h-[78%] w-[62%] object-contain object-bottom drop-shadow-[0_24px_28px_rgba(0,0,0,0.65)]"
              />

              {/* Smartphones (Upper-Right, clear of laptop display) */}
              <Image
                src="/images/products/smartphones/iphone-15-pro.png"
                alt=""
                width={960}
                height={1279}
                priority
                sizes="(min-width: 1024px) 260px, 38vw"
                className="pointer-events-none absolute right-[3%] sm:right-[4%] top-[4%] z-20 h-[62%] w-[35%] object-contain drop-shadow-[0_20px_26px_rgba(0,0,0,0.62)]"
              />

              {/* Printer (Lower-Right Transparent Cutout — no white card box) */}
              <Image
                src="/images/products/printers/hp-laserjet-printer.png"
                alt=""
                width={900}
                height={854}
                sizes="(min-width: 1024px) 220px, 32vw"
                className="pointer-events-none absolute bottom-[6%] right-[1%] sm:right-[2%] z-30 h-[41%] w-[31%] object-contain object-bottom drop-shadow-[0_20px_24px_rgba(0,0,0,0.72)]"
              />

              {/* Floating Department Badges */}
              <span className="pointer-events-none absolute left-[4%] top-[5%] z-30 hidden rounded-full border border-white/15 bg-slate-950/65 px-3 py-1 font-label text-label-sm text-blue-100 backdrop-blur-sm sm:inline-flex">
                LAPTOPS
              </span>
              <span className="pointer-events-none absolute right-[4%] top-[1%] z-30 hidden rounded-full border border-white/15 bg-slate-950/65 px-3 py-1 font-label text-label-sm text-blue-100 backdrop-blur-sm sm:inline-flex">
                SMARTPHONES
              </span>
              <span className="pointer-events-none absolute bottom-[1%] right-[6%] z-30 hidden rounded-full border border-white/15 bg-slate-950/65 px-3 py-1 font-label text-label-sm text-blue-100 backdrop-blur-sm sm:inline-flex">
                PRINTERS
              </span>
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
