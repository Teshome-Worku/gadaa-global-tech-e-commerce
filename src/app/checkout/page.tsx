import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout | Gadaa Global Technologies",
  description:
    "Complete your guest order with Bole showroom pickup or Addis Ababa delivery and Pay Later confirmation at Gadaa Global Technologies.",
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1">
        <CheckoutView />
      </main>
      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
