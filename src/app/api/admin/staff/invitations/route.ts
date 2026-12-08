import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { cancelStaffInvitation, resendStaffInvitation } from "@/lib/services/admin/adminStaffService";

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApiSession("ADMIN");
  if (!auth.ok) return auth.response;
  try {
    const body = await request.json().catch(() => null) as { id?: unknown; action?: unknown } | null;
    if (!body || typeof body.id !== "string" || !["resend", "cancel"].includes(String(body.action))) {
      return NextResponse.json({ error: "Provide an invitation id and a valid action." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    if (body.action === "cancel") {
      await cancelStaffInvitation(body.id);
      return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    }
    const invitation = await resendStaffInvitation(body.id);
    return NextResponse.json({ invitation }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof AdminOperationError) return NextResponse.json({ error: error.message, code: error.code }, { status: error.statusCode, headers: { "Cache-Control": "no-store" } });
    console.error("[PATCH /api/admin/staff/invitations] Error:", error);
    return NextResponse.json({ error: "Could not update this invitation." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
