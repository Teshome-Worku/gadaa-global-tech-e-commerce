import { NextRequest, NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/adminAuth";
import { getAdminOrderTrend } from "@/lib/services/admin/adminDashboardService";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;
  const requested = request.nextUrl.searchParams.get("range") ?? "30";
  const range = (["7", "30", "90", "all"] as const).find((item) => item === requested) ?? "30";
  try {
    const trend = await getAdminOrderTrend(range);
    return NextResponse.json({ trend }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[GET /api/admin/dashboard] Error:", error);
    return NextResponse.json({ error: "Failed to load dashboard analytics." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
