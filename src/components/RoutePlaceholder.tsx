import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";

interface RoutePlaceholderProps {
  title: string;
  description: string;
}

export function RoutePlaceholder({ title, description }: RoutePlaceholderProps) {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1 max-w-[1360px] mx-auto w-full px-4 md:px-6 py-12 flex items-center justify-center">
        <section className="max-w-lg w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-6 md:p-8 flex flex-col gap-4">
          <span className="inline-flex self-start px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-secondary">
            Upcoming Phase Module
          </span>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            {title}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {description}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-lg transition-colors duration-state-change"
            >
              <span>Browse All Products</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change"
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
