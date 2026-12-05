import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { updateProductInventorySettings } from "@/lib/services/admin/adminInventoryService";
import { UPDATE_INVENTORY_SETTINGS_SCHEMA } from "@/lib/validation/admin";

export async function PATCH(request: NextRequest) {
  // Threshold & availability rules are restricted to ADMIN role
  const auth = await requireAdminApiSession("ADMIN");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const parsed = UPDATE_INVENTORY_SETTINGS_SCHEMA.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Invalid inventory threshold payload.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const updated = await updateProductInventorySettings({ input: parsed.data });

    return NextResponse.json(
      { settings: updated },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("[PATCH /api/admin/inventory/settings] Error:", error);
    return NextResponse.json(
      { error: "Failed to update inventory settings." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
