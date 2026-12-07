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
        {/* Premium electronics hero */}
        <section
          aria-labelledby="hero-heading"
          className="relative isolate overflow-hidden border-b border-white/10 bg-[#030b1c] text-white"
        >
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <div className="absolute -left-40 top-[-18rem] h-[42rem] w-[42rem] rounded-full bg-blue-600/10 blur-3xl" />
            <div className="absolute right-[-10rem] top-[-15rem] h-[44rem] w-[58rem] rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_48%,rgba(19,104,255,0.18),transparent_48%)]" />
          </div>

          <div className="relative mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-5 px-4 py-10 sm:gap-8 sm:px-6 sm:py-12 lg:min-h-[620px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-2 lg:py-14">
            <div className="relative z-10 flex max-w-[590px] flex-col items-start gap-5 sm:gap-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/50 bg-blue-500/10 px-4 py-2 font-label text-label-md text-blue-100 shadow-[0_0_28px_rgba(0,102,255,0.12)]">
                <Zap className="h-4 w-4 fill-current text-blue-300" aria-hidden="true" />
                Premium Electronics Store
              </span>

              <h1
                id="hero-heading"
                className="max-w-[590px] text-balance font-display text-[2.75rem] font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[3.75rem] xl:text-[4.5rem] 2xl:text-[5rem]"
              >
                Precision Tech
                <br />
                for <span className="bg-gradient-to-r from-blue-500 via-blue-400 to-sky-300 bg-clip-text italic text-transparent">Work &amp; Life</span>
              </h1>

              <p className="max-w-[500px] font-body text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                Discover smartphones, laptops, printers and more from trusted
                technology brands &mdash; all in one place.
              </p>

              <div className="grid w-full max-w-[440px] grid-cols-2 gap-3 pt-1 sm:flex sm:w-auto sm:max-w-none sm:gap-4">
                <Link
                  href="/products"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-3 font-label text-label-md text-white shadow-[0_10px_30px_rgba(0,91,255,0.28)] transition hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 sm:px-7 sm:text-label-lg"
                >
                  Shop Now
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={primaryPhoneHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-300/80 bg-white/[0.03] px-4 py-3 font-label text-label-md text-white transition hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 sm:px-7 sm:text-label-lg"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call Now
                </a>
              </div>
            </div>

            <div
              role="img"
              aria-label="Laptop, smartphone and printer product showcase"
              className="relative mx-auto h-[300px] w-full max-w-[680px] sm:h-[390px] md:h-[450px] lg:h-[520px]"
            >
              <div className="absolute left-[18%] top-[9%] h-[62%] w-[70%] rounded-full bg-blue-500/25 blur-[70px]" aria-hidden="true" />
              <div className="absolute bottom-[8%] left-[4%] h-[25%] w-[91%] rounded-[50%] border border-blue-300/35 bg-gradient-to-b from-blue-300/20 via-blue-800/25 to-[#020817] shadow-[0_24px_65px_rgba(0,91,255,0.26)]" aria-hidden="true" />
              <div className="absolute bottom-[17%] left-[11%] h-px w-[76%] bg-gradient-to-r from-transparent via-blue-300/80 to-transparent" aria-hidden="true" />

              <Image
                src="/images/products/laptops/hp-elitebook-840-g8.png"
                alt=""
                width={960}
                height={887}
                priority
                sizes="(min-width: 1024px) 560px, 90vw"
                className="absolute bottom-[8%] left-[-3%] z-10 h-[75%] w-[82%] object-contain drop-shadow-[0_28px_28px_rgba(0,0,0,0.55)]"
              />
              <Image
                src="/images/products/smartphones/iphone-15-pro.png"
                alt=""
                width={960}
                height={1279}
                sizes="(min-width: 1024px) 260px, 42vw"
                className="absolute right-[9%] top-[0%] z-20 h-[72%] w-[38%] object-contain drop-shadow-[0_22px_24px_rgba(0,0,0,0.48)]"
              />
              <div className="absolute bottom-[9%] right-0 z-30 flex h-[34%] w-[34%] items-center justify-center overflow-hidden rounded-2xl border border-white/70 bg-slate-100 p-2 shadow-[0_22px_36px_rgba(0,0,0,0.42)] sm:rounded-3xl sm:p-3">
                <Image
                  src="/images/products/printers/hp-laserjet-printer.png"
                  alt=""
                  width={900}
                  height={854}
                  sizes="(min-width: 1024px) 230px, 34vw"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="absolute right-[5%] top-[7%] z-30 hidden rounded-full border border-white/15 bg-slate-950/55 px-3 py-1.5 font-label text-label-sm text-blue-100 backdrop-blur sm:inline-flex">
                SMARTPHONES
              </span>
              <span className="absolute bottom-[2%] left-[10%] z-30 hidden rounded-full border border-white/15 bg-slate-950/55 px-3 py-1.5 font-label text-label-sm text-blue-100 backdrop-blur sm:inline-flex">
                LAPTOPS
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
