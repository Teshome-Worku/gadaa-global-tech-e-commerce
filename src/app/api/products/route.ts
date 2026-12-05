import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { queryCatalogApi } from "@/lib/services/products/productService";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const rawParams = {
      q: sp.get("q") ?? undefined,
      categories: sp.get("category") ?? sp.get("categories") ?? undefined,
      brands: sp.get("brand") ?? sp.get("brands") ?? undefined,
      priceMin: sp.get("min") ?? sp.get("priceMin") ?? undefined,
      priceMax: sp.get("max") ?? sp.get("priceMax") ?? undefined,
      availability: sp.get("availability") ?? undefined,
      conditions: sp.get("condition") ?? sp.get("conditions") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ?? undefined,
      limit: sp.get("limit") ?? undefined,
    };

    const result = await queryCatalogApi(rawParams);
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid catalog query parameters.", details: error.flatten() },
        { status: 400 }
      );
    }

    console.error("[GET /api/products] Error querying catalog:", error);
    return NextResponse.json(
      { error: "Failed to load product catalog." },
      { status: 500 }
    );
  }
}
