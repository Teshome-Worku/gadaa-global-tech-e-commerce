import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { updateAdminOrderStatus } from "@/lib/services/admin/adminOrderService";
import { UPDATE_ORDER_STATUS_SCHEMA } from "@/lib/validation/admin";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const parsed = UPDATE_ORDER_STATUS_SCHEMA.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Invalid order status update payload.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const result = await updateAdminOrderStatus({
      orderId: id,
      input: parsed.data,
      actor: auth.session.user,
    });

    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("[PATCH /api/admin/orders/[id]/status] Error:", error);
    return NextResponse.json(
      { error: "Failed to update order status." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
