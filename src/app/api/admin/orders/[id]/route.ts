import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { getAdminOrderDetail } from "@/lib/services/admin/adminOrderService";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const order = await getAdminOrderDetail(id);
    if (!order) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { order },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[GET /api/admin/orders/[id]] Error:", error);
    return NextResponse.json(
      { error: "Failed to load order details." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
