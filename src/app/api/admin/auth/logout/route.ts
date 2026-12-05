import { NextResponse } from "next/server";
import {
  revokeCurrentStaffSession,
  STAFF_SESSION_COOKIE,
} from "@/lib/auth/adminAuth";

export async function POST() {
  try {
    await revokeCurrentStaffSession();
  } catch (error) {
    console.error("[POST /api/admin/auth/logout] Error:", error);
  }

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set({
    name: STAFF_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
