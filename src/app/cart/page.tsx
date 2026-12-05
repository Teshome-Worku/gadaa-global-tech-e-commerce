import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Shopping Cart | Gadaa Global Technologies",
  description:
    "Review items in your Gadaa Global Technologies shopping cart, manage quantities with live ETB pricing and stock checks, and prepare for checkout.",
};

export default function CartPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1">
        <CartView />
      </main>
      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
