import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { STORE_RESOLVE_SCHEMA } from "@/lib/validation/storeResolve";
import { resolveGuestStoreState } from "@/lib/services/store/storeResolutionService";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400 }
      );
    }

    const parsed = STORE_RESOLVE_SCHEMA.parse(body);
    const resolved = await resolveGuestStoreState(parsed);

    return NextResponse.json(resolved, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Invalid cart or wishlist resolution payload.",
          details: error.flatten(),
        },
        { status: 400 }
      );
    }

    console.error("[POST /api/store/resolve] Error resolving store state:", error);
    return NextResponse.json(
      { error: "Failed to resolve cart and wishlist items." },
      { status: 500 }
    );
  }
}
