import Image from "next/image";
import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { CATEGORIES, STORE_INFO } from "@/data/catalog";

export function Footer() {
  return (
    <footer className="bg-light-primary text-light-on-primary border-t border-light-primary-container">
      <div className="max-w-[1360px] mx-auto px-4 md:px-6 py-10 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-light-primary-container">
          {/* Brand Summary */}
          <div className="flex flex-col gap-3">
            <Link href="/" className="flex items-center gap-3 w-fit">
              <div className="w-12 h-12 rounded-full bg-white p-0.5 relative overflow-hidden shrink-0">
                <Image
                  src="/images/gadaa-emblem.png"
                  alt="Gadaa Global Technologies logo"
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-title-md font-bold text-light-on-primary leading-tight">
                  {STORE_INFO.shortName}
                </span>
                <span className="font-label text-label-sm font-semibold text-light-on-primary-container uppercase tracking-wider">
                  {STORE_INFO.code}
                </span>
              </div>
            </Link>
            <p className="font-body text-body-md text-light-on-primary-container max-w-xs">
              Electronics retail for work and everyday life in Addis Ababa —
              smartphones, laptops, desktops, tablets, printers, cameras, and
              accessories.
            </p>
          </div>

          {/* Categories Column */}
          <div className="flex flex-col gap-3">
            <h2 className="font-headline text-title-sm text-light-on-primary uppercase tracking-wider">
              Categories
            </h2>
            <ul className="flex flex-col gap-2">
              <li>
                <Link
                  href="/products"
                  className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary transition-colors"
                >
                  All Products ({STORE_INFO.totalCatalogCount})
                </Link>
              </li>
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Store & Customer Links */}
          <div className="flex flex-col gap-3">
            <h2 className="font-headline text-title-sm text-light-on-primary uppercase tracking-wider">
              Store &amp; Support
            </h2>
            <ul className="flex flex-col gap-2">
              <li>
                <Link
                  href="/"
                  className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary transition-colors"
                >
                  About Gadaa
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary transition-colors"
                >
                  Contact &amp; Customer Support
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary transition-colors"
                >
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="font-body text-body-md text-light-on-primary-container hover:text-light-on-primary transition-colors"
                >
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Bole Showroom Details */}
          <div className="flex flex-col gap-3">
            <h2 className="font-headline text-title-sm text-light-on-primary uppercase tracking-wider">
              Bole Showroom
            </h2>
            <div className="flex flex-col gap-2.5 font-body text-body-md text-light-on-primary-container">
              <p className="flex items-start gap-2">
                <MapPin
                  className="w-4 h-4 mt-1 shrink-0 text-light-inverse-primary"
                  aria-hidden="true"
                />
                <span>{STORE_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2 font-mono text-mono-sm text-light-on-primary tabular-nums">
                <Phone
                  className="w-4 h-4 shrink-0 text-light-inverse-primary"
                  aria-hidden="true"
                />
                <span>{STORE_INFO.phoneDisplay}</span>
              </p>
              <p className="font-body text-body-sm text-light-on-primary-container">
                In-store pickup and direct hardware consultation available.
              </p>
              <a
                href={STORE_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-success text-on-success font-label text-label-md hover:opacity-95 transition-opacity w-fit"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Notice */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-body-sm text-light-on-primary-container">
          <p>
            © {new Date().getFullYear()} Gadaa Global Technologies. Bole, Addis
            Ababa.
          </p>
          <p>
            Sample ETB pricing and stock indicators are illustrative and subject
            to in-store confirmation.
          </p>
        </div>
      </div>
    </footer>
  );
}
