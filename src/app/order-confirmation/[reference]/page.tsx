import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ToastNotification } from "@/components/ToastNotification";
import { OrderConfirmationView } from "@/components/checkout/OrderConfirmationView";
import { isDatabaseConfigured } from "@/lib/db/prisma";
import { findOrderByConfirmationToken } from "@/lib/db/repositories/orderRepository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmation | Gadaa Global Technologies",
  description:
    "View your Gadaa Global Technologies order confirmation and next steps.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;

  if (!isDatabaseConfigured()) {
    notFound();
  }

  const order = await findOrderByConfirmationToken(reference);
  if (!order) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header />
      <main className="flex-1">
        <OrderConfirmationView order={order} />
      </main>
      <Footer />
      <MobileBottomNav />
      <ToastNotification />
    </div>
  );
}
