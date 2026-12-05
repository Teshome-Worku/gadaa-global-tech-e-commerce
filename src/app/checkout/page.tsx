import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";
import { CheckoutPrepView } from "@/components/checkout/CheckoutPrepView";

export const metadata: Metadata = {
  title: "Checkout Preview | Gadaa Global Technologies",
  description:
    "Review your database-verified shopping cart items ahead of Phase 5 checkout and payment integration.",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1">
        <CheckoutPrepView />
      </main>
      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
