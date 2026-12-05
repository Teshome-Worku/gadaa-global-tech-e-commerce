import { NextRequest, NextResponse } from "next/server";
import { CHECKOUT_ORDER_SCHEMA } from "@/lib/validation/checkout";
import {
  CheckoutOrderError,
  placeGuestOrder,
} from "@/lib/services/orders/orderService";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a valid JSON object." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const parsed = CHECKOUT_ORDER_SCHEMA.safeParse(body);
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      const firstFieldError = Object.values(flattened.fieldErrors)
        .flat()
        .find(Boolean);
      const firstFormError = flattened.formErrors[0];

      return NextResponse.json(
        {
          error:
            firstFieldError ??
            firstFormError ??
            "Please review your checkout details and try again.",
          fieldErrors: flattened.fieldErrors,
          formErrors: flattened.formErrors,
        },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const result = await placeGuestOrder(parsed.data);

    return NextResponse.json(
      {
        orderNumber: result.order.orderNumber,
        confirmationToken: result.order.confirmationToken,
        redirectUrl: `/order-confirmation/${result.order.confirmationToken}`,
        purchasedItems: result.purchasedItems,
        idempotentReplay: result.idempotentReplay,
      },
      {
        status: result.idempotentReplay ? 200 : 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    if (error instanceof CheckoutOrderError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          productId: error.productId,
          availableQuantity: error.availableQuantity,
        },
        {
          status: error.statusCode,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    console.error("[POST /api/orders] Unexpected error placing order:", error);
    return NextResponse.json(
      {
        error:
          "We could not place your order right now due to a server error. Your cart has been preserved — please try again.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
