
import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "./payment.service";
import { verifyPaymentSchema } from "./payment.validation";

class PaymentController {
    async createOrder(request: NextRequest) {
        try {
            const body: unknown = await request.json();

            if (!body || typeof body !== "object" || Array.isArray(body)) {
                return NextResponse.json(
                    { success: false, message: "Invalid request body" },
                    { status: 400 }
                );
            }

            const { bookingId, idempotencyKey } = body as Record<string, unknown>;

            if (typeof bookingId !== "string" || !bookingId.trim()) {
                return NextResponse.json(
                    { success: false, message: "Booking ID is required" },
                    { status: 400 }
                );
            }

            if (
                typeof idempotencyKey !== "string" ||
                !idempotencyKey.trim() ||
                idempotencyKey.length > 100
            ) {
                return NextResponse.json(
                    { success: false, message: "A valid idempotency key is required" },
                    { status: 400 }
                );
            }

            const result = await paymentService.createOrder(
                bookingId,
                idempotencyKey
            );

            return NextResponse.json(
                {
                    success: true,
                    message: "Payment order created successfully",
                    data: result,
                },
                { status: 201 }
            );

        } catch (error) {
            console.error("Payment controller error:", error);

            const message =
                error instanceof Error
                    ? error.message
                    : "Unable to create payment order";

            const status =
                message === "Booking not found" ? 404 :
                    message.includes("already") ||
                        message.includes("not eligible") ||
                        message.includes("Idempotency") ? 409 :
                        400;

            return NextResponse.json(
                {
                    success: false,
                    message,
                },
                { status }
            );
        }
    }

    async verifyPayment(request: NextRequest) {
        try {
            const body: unknown = await request.json();

            const validation = verifyPaymentSchema.safeParse(body);

            if (!validation.success) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid payment verification details",
                        errors: validation.error.flatten().fieldErrors,
                    },
                    { status: 400 }
                );
            }

            const result = await paymentService.verifyPayment(
                validation.data
            );

            return NextResponse.json(
                {
                    success: true,
                    message: result.message,
                    data: result,
                },
                { status: 200 }
            );

        } catch (error) {
            console.error("Payment verification controller error:", error);

            const message =
                error instanceof Error
                    ? error.message
                    : "Payment verification failed";

            return NextResponse.json(
                {
                    success: false,
                    message,
                },
                { status: 400 }
            );
        }
    }


}

export const paymentController = new PaymentController();
