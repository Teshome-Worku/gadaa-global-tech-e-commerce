import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { adjustProductStock } from "@/lib/services/admin/adminInventoryService";
import { ADJUST_STOCK_SCHEMA } from "@/lib/validation/admin";

export async function POST(request: NextRequest) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const parsed = ADJUST_STOCK_SCHEMA.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Invalid stock adjustment payload.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const item = await adjustProductStock({
      input: parsed.data,
      actor: auth.session.user,
    });

    return NextResponse.json(
      { item },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("[POST /api/admin/inventory/adjust] Error:", error);
    return NextResponse.json(
      { error: "Failed to adjust stock." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
