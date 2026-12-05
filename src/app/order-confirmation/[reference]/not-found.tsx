import Link from "next/link";
import { ArrowRight, SearchX } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";

export default function OrderConfirmationNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1 max-w-[1360px] mx-auto w-full px-4 md:px-6 py-12">
        <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-8 md:p-12 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary">
            <SearchX className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              Order confirmation not found
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              This confirmation link is invalid or expired. If you recently
              placed an order, please contact our Bole sales desk with your
              order number.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-lg transition-colors"
          >
            <span>Browse Products</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </main>
      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
