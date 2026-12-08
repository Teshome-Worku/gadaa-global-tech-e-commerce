import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import { setStaffUserActive, setStaffUserRole } from "@/lib/services/admin/adminStaffService";
import { TOGGLE_STAFF_ACTIVE_SCHEMA } from "@/lib/validation/admin";
import { UPDATE_STAFF_ROLE_SCHEMA } from "@/lib/validation/admin";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession("ADMIN");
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

    if (typeof body.role === "string") {
      const parsedRole = UPDATE_STAFF_ROLE_SCHEMA.safeParse(body);
      if (!parsedRole.success) return NextResponse.json({ error: "Invalid staff role." }, { status: 400, headers: { "Cache-Control": "no-store" } });
      const user = await setStaffUserRole({ targetUserId: id, actorUserId: auth.session.user.id, role: parsedRole.data.role });
      return NextResponse.json({ user }, { status: 200, headers: { "Cache-Control": "no-store" } });
    }

    const parsed = TOGGLE_STAFF_ACTIVE_SCHEMA.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const user = await setStaffUserActive({
      targetUserId: id,
      actorUserId: auth.session.user.id,
      isActive: parsed.data.isActive,
    });

    return NextResponse.json(
      { user },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof AdminOperationError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("[PATCH /api/admin/staff/[id]] Error:", error);
    return NextResponse.json(
      { error: "Failed to update staff status." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
