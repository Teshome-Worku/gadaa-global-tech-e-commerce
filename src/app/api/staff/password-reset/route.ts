import { NextRequest, NextResponse } from "next/server";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { resetLinkedStaffPassword } from "@/lib/services/admin/adminStaffService";
import { RESET_STAFF_PASSWORD_SCHEMA } from "@/lib/validation/admin";

export async function POST(request: NextRequest) {
  try {
    const parsed = RESET_STAFF_PASSWORD_SCHEMA.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid password reset request." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    await resetLinkedStaffPassword(parsed.data);
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AdminOperationError) return NextResponse.json({ error: error.message, code: error.code }, { status: error.statusCode, headers: { "Cache-Control": "no-store" } });
    console.error("[POST /api/staff/password-reset] Error:", error);
    return NextResponse.json({ error: "Could not update this password." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
