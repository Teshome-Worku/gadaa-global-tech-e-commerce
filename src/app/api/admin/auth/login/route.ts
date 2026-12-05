import { NextRequest, NextResponse } from "next/server";
import {
  authenticateStaffUser,
  buildSessionCookieOptions,
} from "@/lib/auth/adminAuth";
import { STAFF_LOGIN_SCHEMA } from "@/lib/validation/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const parsed = STAFF_LOGIN_SCHEMA.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            "Please enter a valid email and password.",
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const result = await authenticateStaffUser({
      email: parsed.data.email,
      password: parsed.data.password,
      userAgent: request.headers.get("user-agent"),
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.reason },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const response = NextResponse.json(
      { user: result.user },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    response.cookies.set({
      ...buildSessionCookieOptions(result.expiresAt),
      value: result.rawToken,
    });
    return response;
  } catch (error) {
    console.error("[POST /api/admin/auth/login] Error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
