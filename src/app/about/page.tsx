import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Headphones,
  MapPin,
  MessageCircle,
  Phone,
  Store,
} from "lucide-react";
import { CATEGORIES, STORE_INFO } from "@/data/catalog";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileBottomNav } from "@/components/MobileBottomNav";

export const metadata: Metadata = {
  title: "About Gadaa Global Technologies | Addis Ababa",
  description:
    "Learn about Gadaa Global Technologies, an electronics retailer in Bole, Addis Ababa. Explore the products and visit our showroom.",
};

const categoryImages: Record<string, { src: string; alt: string }> = {
  smartphones: {
    src: "/images/products/smartphones/iphone-15-pro.png",
    alt: "Smartphone product from the Gadaa catalog",
  },
  "computers-laptops": {
    src: "/images/products/laptops/hp-elitebook-840-g8.png",
    alt: "Laptop product from the Gadaa catalog",
  },
  tablets: {
    src: "/images/products/tablets/apple-ipad-air.jpg",
    alt: "Tablet product from the Gadaa catalog",
  },
  printers: {
    src: "/images/products/printers/hp-laserjet-printer.png",
    alt: "Printer product from the Gadaa catalog",
  },
  cameras: {
    src: "/images/products/cameras/sony-alpha-7r-iv.jpg",
    alt: "Camera product from the Gadaa catalog",
  },
  accessories: {
    src: "/images/products/accessories/bose-anc-headphones.jpg",
    alt: "Headphones from the Gadaa accessories catalog",
  },
};

const phoneHref = (phone: string) =>
  `tel:+251${phone.replace(/\D/g, "").replace(/^0/, "")}`;

const directionsHref =
  "https://www.google.com/maps/place/Gadaa+Global+Technologies/@8.993469,38.7905582,83m/data=!3m1!1e3!4m14!1m7!3m6!1s0x164b85fcfdcfe717:0xac948a1024e4131!2sGadaa+Global+Technologies!8m2!3d8.9933971!4d38.7905711!16s%2Fg%2F11_07t_pp4!3m5!1s0x164b85fcfdcfe717:0xac948a1024e4131!8m2!3d8.9933971!4d38.7905711!16s%2Fg%2F11_07t_pp4?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />

      <main className="flex-1">
        <section className="relative isolate overflow-hidden bg-[#030b1c] text-white">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_76%_44%,rgba(20,103,255,0.28),transparent_52%)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto grid max-w-[1360px] items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:py-20">
            <div className="flex flex-col items-start gap-5 sm:gap-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/10 px-3.5 py-2 font-label text-label-sm text-blue-100">
                <Store className="h-4 w-4" aria-hidden="true" />
                Gadaa Global Technologies
              </span>
              <h1 className="max-w-2xl text-balance font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Technology That Connects You to More.
              </h1>
              <p className="max-w-xl font-body text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                Explore smartphones, computers, tablets, printers, cameras and
                accessories from our Bole showroom in Addis Ababa.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/products"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-label text-label-md text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                >
                  Browse products
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/40 px-5 py-3 font-label text-label-md text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                >
                  Contact us
                </Link>
              </div>
            </div>

            <figure className="relative isolate aspect-[4/3] overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-[0_30px_80px_rgba(0,0,0,0.38)]">
              <Image
                src="/images/gadaa-storefront.png"
                alt="Gadaa Global Technologies showroom in Bole, Addis Ababa"
                fill
                priority
                sizes="(min-width: 1024px) 620px, 100vw"
                className="object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent"
                aria-hidden="true"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-6">
                <span className="font-label text-label-md text-white sm:text-label-lg">
                  Visit our Bole showroom
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/45 px-3 py-1.5 font-label text-label-sm text-white backdrop-blur">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Addis Ababa
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1200px] gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-20">
          <div>
            <p className="font-label text-label-sm uppercase tracking-[0.16em] text-light-secondary">
              Who we are
            </p>
            <h2 className="mt-3 font-headline text-3xl font-bold tracking-tight text-light-primary sm:text-4xl">
              A local place for everyday technology.
            </h2>
            <div className="mt-5 flex max-w-2xl flex-col gap-4 font-body text-body-md leading-7 text-light-on-surface-variant">
              <p>
                Gadaa Global Technologies is an electronics retailer located at
                {" "}
                {STORE_INFO.shortAddress}, Addis Ababa. We bring a broad range
                of technology products together so customers can explore what
                fits their work and everyday needs.
              </p>
              <p>
                Browse the catalog online, get in touch with the team about a
                product, or visit the showroom to see the store in person.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="flex gap-4 rounded-xl border border-light-outline-variant bg-white p-5 shadow-sm">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-light-secondary-container text-light-secondary">
                <Store className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-title-md text-light-primary">
                  Visit the showroom
                </h3>
                <p className="mt-1 font-body text-body-sm leading-6 text-light-on-surface-variant">
                  Find us at {STORE_INFO.address}.
                </p>
              </div>
            </div>
            <div className="flex gap-4 rounded-xl border border-light-outline-variant bg-white p-5 shadow-sm">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-light-secondary-container text-light-secondary">
                <Headphones className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-title-md text-light-primary">
                  Talk with our team
                </h3>
                <p className="mt-1 font-body text-body-sm leading-6 text-light-on-surface-variant">
                  Contact us with questions about products or a showroom visit.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-label text-label-sm uppercase tracking-[0.16em] text-light-secondary">
                What we offer
              </p>
              <h2 className="mt-3 font-headline text-3xl font-bold tracking-tight text-light-primary sm:text-4xl">
                Explore our technology departments
              </h2>
              <p className="mt-3 font-body text-body-md leading-7 text-light-on-surface-variant">
                Browse the categories available in the Gadaa product catalog.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
              {CATEGORIES.map((category) => {
                const image = categoryImages[category.slug];
                return (
                  <Link
                    key={category.slug}
                    href={`/products?category=${category.slug}`}
                    className="group overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface transition duration-200 hover:-translate-y-1 hover:border-light-secondary/50 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        sizes="(min-width: 1280px) 200px, (min-width: 768px) 30vw, 45vw"
                        className="object-contain p-2 transition-transform duration-300 group-hover:scale-105 sm:p-3"
                      />
                    </div>
                    <div className="flex min-h-[76px] items-center justify-between gap-2 p-3 sm:p-4">
                      <div className="flex min-w-0 items-center gap-2">
                        <CategoryIcon
                          name={category.iconName}
                          className="h-4 w-4 shrink-0 text-light-secondary"
                        />
                        <span className="font-label text-label-sm text-light-primary sm:text-label-md">
                          {category.name}
                        </span>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-light-on-surface-variant transition-transform group-hover:translate-x-1 group-hover:text-light-secondary"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="font-label text-label-sm uppercase tracking-[0.16em] text-light-secondary">
              Why choose Gadaa
            </p>
            <h2 className="mt-3 font-headline text-3xl font-bold tracking-tight text-light-primary sm:text-4xl">
              Shop your way, with support nearby.
            </h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Store,
                title: "A broad product range",
                body: "Explore six electronics departments in one online catalog.",
              },
              {
                icon: MapPin,
                title: "A physical Bole showroom",
                body: "Visit the showroom for in-store pickup and direct hardware consultation.",
              },
              {
                icon: MessageCircle,
                title: "Direct customer support",
                body: "Call or message the team with product and visit questions.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <article
                key={title}
                className="rounded-xl border border-light-outline-variant bg-white p-5 sm:p-6"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-light-secondary-container text-light-secondary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-headline text-title-md text-light-primary">
                  {title}
                </h3>
                <p className="mt-2 font-body text-body-md leading-6 text-light-on-surface-variant">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[#030b1c] text-white">
          <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="font-label text-label-sm uppercase tracking-[0.16em] text-blue-300">
                Visit our showroom
              </p>
              <h2 className="mt-3 font-headline text-3xl font-bold tracking-tight sm:text-4xl">
                Come see Gadaa in Bole.
              </h2>
              <p className="mt-3 flex items-start gap-2 font-body text-body-md leading-6 text-slate-300">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-blue-300" aria-hidden="true" />
                <span>{STORE_INFO.address}</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                {STORE_INFO.phones.map((phone) => (
                  <a
                    key={phone}
                    href={phoneHref(phone)}
                    className="inline-flex items-center gap-2 font-mono text-mono-sm text-white hover:text-blue-200"
                  >
                    <Phone className="h-4 w-4 text-blue-300" aria-hidden="true" />
                    {phone}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-stretch gap-3 sm:flex-row lg:flex-col">
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/30 px-5 py-3 font-label text-label-md text-white transition-colors hover:bg-white/10"
              >
                Get directions
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-label text-label-md text-white transition-colors hover:bg-blue-500"
              >
                Contact Gadaa
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
