import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { AdminOperationError } from "@/lib/services/admin/adminErrors";
import {
  createStaffUser,
  listStaffUsers,
} from "@/lib/services/admin/adminStaffService";
import { CREATE_STAFF_USER_SCHEMA } from "@/lib/validation/admin";

export async function GET() {
  const auth = await requireAdminApiSession("ADMIN");
  if (!auth.ok) return auth.response;

  try {
    const users = await listStaffUsers();
    return NextResponse.json(
      { users },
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

    const parsed = CREATE_STAFF_USER_SCHEMA.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid staff account payload.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const user = await createStaffUser(parsed.data);
    return NextResponse.json(
      { user },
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
      { error: "Failed to create staff user." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
