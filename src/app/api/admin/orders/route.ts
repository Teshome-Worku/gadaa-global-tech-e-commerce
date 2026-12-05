import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { listAdminOrders } from "@/lib/services/admin/adminOrderService";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = request.nextUrl.searchParams;
    const data = await listAdminOrders({
      q: sp.get("q") ?? undefined,
      status: sp.get("status") ?? undefined,
      paymentStatus: sp.get("paymentStatus") ?? undefined,
      fulfillmentMethod: sp.get("fulfillmentMethod") ?? undefined,
      dateFrom: sp.get("dateFrom") ?? undefined,
      dateTo: sp.get("dateTo") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ?? undefined,
      limit: sp.get("limit") ?? undefined,
    });

    return NextResponse.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid order filter parameters.", details: error.flatten() },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("[GET /api/admin/orders] Error:", error);
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
