import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { listAdminInventory } from "@/lib/services/admin/adminInventoryService";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const sp = request.nextUrl.searchParams;
    const data = await listAdminInventory({
      q: sp.get("q") ?? undefined,
      category: sp.get("category") ?? undefined,
      stockStatus: sp.get("stockStatus") ?? undefined,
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
        { error: "Invalid inventory query parameters.", details: error.flatten() },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("[GET /api/admin/inventory] Error:", error);
    return NextResponse.json(
      { error: "Failed to load inventory." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
