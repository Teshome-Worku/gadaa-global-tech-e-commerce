import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  MessageCircle,
  Phone,
  Store,
} from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { STORE_INFO } from "@/lib/types/catalog";

export const metadata: Metadata = {
  title: "Contact Gadaa Global Technologies | Customer Support",
  description:
    "Contact Gadaa Global Technologies in Bole Medanialem, Addis Ababa by phone or WhatsApp, or get directions to the showroom.",
};

const phoneHref = (phone: string) =>
  `tel:+251${phone.replace(/\D/g, "").replace(/^0/, "")}`;

const directionsHref =
  "https://www.google.com/maps/place/Gadaa+Global+Technologies/@8.993469,38.7905582,83m/data=!3m1!1e3!4m14!1m7!3m6!1s0x164b85fcfdcfe717:0xac948a1024e4131!2sGadaa+Global+Technologies!8m2!3d8.9933971!4d38.7905711!16s%2Fg%2F11_07t_pp4!3m5!1s0x164b85fcfdcfe717:0xac948a1024e4131!8m2!3d8.9933971!4d38.7905711!16s%2Fg%2F11_07t_pp4?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D";

const whatsappHref = new URL(STORE_INFO.whatsappHref);
whatsappHref.searchParams.set(
  "text",
  "Hello Gadaa Global Technologies, I have a question and would like support."
);

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />

      <main className="flex-1">
        <section className="relative isolate overflow-hidden bg-[#030b1c] text-white">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_36%,rgba(20,103,255,0.25),transparent_48%)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto flex max-w-[1200px] flex-col items-start gap-5 px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/10 px-3.5 py-2 font-label text-label-sm text-blue-100">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Customer support
            </span>
            <h1 className="max-w-3xl text-balance font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              We&rsquo;re Here to Help.
            </h1>
            <p className="max-w-2xl font-body text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              Have a question about a product, an order, or visiting our
              showroom? Get in touch with the Gadaa team.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappHref.toString()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 font-label text-label-md text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
              <Link
                href="/products"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/35 px-5 py-3 font-label text-label-md text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
              >
                Browse products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-label="Contact options"
          className="mx-auto grid max-w-[1200px] gap-4 px-4 py-8 sm:px-6 sm:py-10 md:grid-cols-3"
        >
          <article className="rounded-xl border border-light-outline-variant bg-white p-5 shadow-sm sm:p-6">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-light-secondary-container text-light-secondary">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-headline text-title-md text-light-primary">
              Call the store
            </h2>
            <p className="mt-1 font-body text-body-sm leading-6 text-light-on-surface-variant">
              Reach the team on either of the listed phone lines.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {STORE_INFO.phones.map((phone) => (
                <a
                  key={phone}
                  href={phoneHref(phone)}
                  className="inline-flex min-h-10 items-center font-mono text-mono-sm text-light-secondary underline-offset-4 hover:underline"
                >
                  {phone}
                </a>
              ))}
            </div>
          </article>

          <article className="rounded-xl border border-light-outline-variant bg-white p-5 shadow-sm sm:p-6">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-headline text-title-md text-light-primary">
              Message on WhatsApp
            </h2>
            <p className="mt-1 font-body text-body-sm leading-6 text-light-on-surface-variant">
              Start a conversation with the Gadaa WhatsApp desk.
            </p>
            <a
              href={whatsappHref.toString()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-10 items-center gap-2 font-label text-label-md text-emerald-700 hover:underline"
            >
              Open WhatsApp
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>

          <article className="rounded-xl border border-light-outline-variant bg-white p-5 shadow-sm sm:p-6">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-light-secondary-container text-light-secondary">
              <Store className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-headline text-title-md text-light-primary">
              Visit the showroom
            </h2>
            <p className="mt-1 font-body text-body-sm leading-6 text-light-on-surface-variant">
              {STORE_INFO.address}
            </p>
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-10 items-center gap-2 font-label text-label-md text-light-secondary hover:underline"
            >
              Get directions
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        </section>

        <section className="mx-auto grid max-w-[1200px] gap-6 px-4 pb-14 sm:px-6 sm:pb-16 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8 lg:pb-20">
          <div className="rounded-2xl border border-light-outline-variant bg-white p-5 shadow-sm sm:p-8">
            <p className="font-label text-label-sm uppercase tracking-[0.16em] text-light-secondary">
              Contact form
            </p>
            <h2 className="mt-2 font-headline text-2xl font-bold text-light-primary sm:text-3xl">
              Start a message
            </h2>
            <p className="mt-2 mb-6 max-w-2xl font-body text-body-md leading-6 text-light-on-surface-variant">
              Fill in the details and we&rsquo;ll prepare a WhatsApp draft for
              you. Review it there and press Send to contact the team; this page
              does not send an email or submit your message to a server.
            </p>
            <ContactForm />
          </div>

          <aside className="flex flex-col gap-5">
            <div className="relative min-h-[240px] overflow-hidden rounded-2xl border border-light-outline-variant bg-slate-900 sm:min-h-[300px]">
              <Image
                src="/images/gadaa-storefront.png"
                alt="The Gadaa Global Technologies storefront in Bole Medanialem, Addis Ababa"
                fill
                sizes="(min-width: 1024px) 400px, 100vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                <p className="font-label text-label-sm uppercase tracking-wider text-blue-200">
                  Bole Medanialem, Addis Ababa
                </p>
                <h3 className="mt-1 font-headline text-title-lg font-semibold">
                  Come by the showroom
                </h3>
                <p className="mt-1 font-body text-body-sm text-slate-200">
                  {STORE_INFO.address}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-low p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-light-secondary"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-headline text-title-md text-light-primary">
                    Find the store
                  </h3>
                  <p className="mt-1 font-body text-body-sm leading-6 text-light-on-surface-variant">
                    {STORE_INFO.address}
                  </p>
                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-10 items-center gap-2 font-label text-label-md text-light-secondary hover:underline"
                  >
                    Open directions
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <Link
              href="/products"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-light-secondary px-5 py-3 font-label text-label-md text-light-on-secondary transition-colors hover:bg-light-secondary-container"
            >
              Continue shopping
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
    </div>
  );
}
