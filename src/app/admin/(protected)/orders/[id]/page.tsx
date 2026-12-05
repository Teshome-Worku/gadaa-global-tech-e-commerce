import { notFound } from "next/navigation";
import { requireAdminPageSession } from "@/lib/auth/adminAuth";
import { getAdminOrderDetail } from "@/lib/services/admin/adminOrderService";
import { AdminOrderDetailView } from "@/components/admin/AdminOrderDetailView";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPageSession();
  const { id } = await params;

  const order = await getAdminOrderDetail(id);
  if (!order) {
    notFound();
  }

  return <AdminOrderDetailView initialOrder={order} />;
}
