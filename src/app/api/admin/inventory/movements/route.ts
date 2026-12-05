import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { listStockMovements } from "@/lib/services/admin/adminInventoryService";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = request.nextUrl.searchParams;
    const productId = sp.get("productId") ?? undefined;
    const movementType = sp.get("movementType") ?? undefined;
    const page = Number(sp.get("page") ?? "1") || 1;
    const limit = Number(sp.get("limit") ?? "20") || 20;

    const data = await listStockMovements({
      productId,
      movementType,
      page,
      limit,
    });

    return NextResponse.json(data, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[GET /api/admin/inventory/movements] Error:", error);
    return NextResponse.json(
      { error: "Failed to load stock movement history." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
