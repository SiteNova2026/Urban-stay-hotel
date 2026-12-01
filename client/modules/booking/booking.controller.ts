
import { NextRequest, NextResponse } from "next/server";

import { bookingService } from "./booking.service";
import { createBookingSchema } from "./booking.validation";

class BookingController {

    async create(request: NextRequest) {
        try {
            const body: unknown = await request.json();

            const validation = createBookingSchema.safeParse(body);

            if (!validation.success) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Validation failed",
                        errors: validation.error.flatten(),
                    },
                    { status: 400 }
                );
            }

            const booking = await bookingService.create(validation.data);

            return NextResponse.json(
                {
                    success: true,
                    message: "Booking created successfully",
                    data: booking,
                },
                { status: 201 }
            );

        } catch (error) {
            console.error("Create booking error:", error);

            return NextResponse.json(
                {
                    success: false,
                    message:
                        error instanceof Error
                            ? error.message
                            : "Something went wrong",
                },
                { status: 500 }
            );
        }
    }

    async findAll() {
        try {
            const bookings = await bookingService.findAll();

            return NextResponse.json({
                success: true,
                message: "Bookings fetched successfully",
                data: bookings,
            });

        } catch (error) {
            console.error("Get bookings error:", error);

            return NextResponse.json(
                {
                    success: false,
                    message: "Failed to fetch bookings",
                },
                { status: 500 }
            );
        }
    }

    async findById(id: string) {
        try {
            const booking = await bookingService.findById(id);

            return NextResponse.json({
                success: true,
                message: "Booking fetched successfully",
                data: booking,
            });

        } catch (error) {
            const message =
                error instanceof Error ? error.message : "Something went wrong";

            return NextResponse.json(
                {
                    success: false,
                    message,
                },
                {
                    status: message === "Booking not found" ? 404 : 500,
                }
            );
        }
    }

}

export const bookingController = new BookingController();
