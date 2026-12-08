import { NextRequest, NextResponse } from "next/server";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { acceptStaffInvitation } from "@/lib/services/admin/adminStaffService";
import { ACCEPT_STAFF_INVITATION_SCHEMA } from "@/lib/validation/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = ACCEPT_STAFF_INVITATION_SCHEMA.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid invitation setup request." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    await acceptStaffInvitation(parsed.data);
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AdminOperationError) return NextResponse.json({ error: error.message, code: error.code }, { status: error.statusCode, headers: { "Cache-Control": "no-store" } });
    console.error("[POST /api/staff/invitations/accept] Error:", error);
    return NextResponse.json({ error: "Could not complete staff invitation." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
