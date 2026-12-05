import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";
import { WishlistView } from "@/components/wishlist/WishlistView";

export const metadata: Metadata = {
  title: "Saved Wishlist | Gadaa Global Technologies",
  description:
    "View your saved electronics wishlist at Gadaa Global Technologies, check live ETB pricing and availability, and move items directly to your shopping cart.",
};

export default function WishlistPage() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1">
        <WishlistView />
      </main>
      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
