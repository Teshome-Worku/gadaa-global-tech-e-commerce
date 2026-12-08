import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { getStaffAccessSnapshot, sendStaffInvitation } from "@/lib/services/admin/adminStaffService";
import { INVITE_STAFF_SCHEMA } from "@/lib/validation/admin";

export async function GET() {
  const auth = await requireAdminApiSession("ADMIN");
  if (!auth.ok) return auth.response;

  try {
    const snapshot = await getStaffAccessSnapshot();
    return NextResponse.json(
      snapshot,
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[GET /api/admin/staff] Error:", error);
    return NextResponse.json(
      { error: "Failed to load staff accounts." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const parsed = INVITE_STAFF_SCHEMA.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid staff account payload.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const invitation = await sendStaffInvitation({ ...parsed.data, actor: auth.session.user });
    return NextResponse.json(
      { invitation },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("[POST /api/admin/staff] Error:", error);
    return NextResponse.json(
      { error: "Failed to send staff invitation." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
