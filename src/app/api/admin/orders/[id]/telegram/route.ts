import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { getAdminOrderDetail } from "@/lib/services/admin/adminOrderService";
import { retryOrderTelegramNotification } from "@/lib/services/orders/orderService";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const order = await getAdminOrderDetail(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const retry = await retryOrderTelegramNotification(order.orderNumber);
    return NextResponse.json(retry, {
      status: retry.result?.ok ? 200 : 502,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[POST /api/admin/orders/[id]/telegram] Error:", error);
    return NextResponse.json(
      { error: "Failed to retry the Telegram notification." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
