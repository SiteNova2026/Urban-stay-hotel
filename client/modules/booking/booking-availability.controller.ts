
import { NextRequest, NextResponse } from "next/server";
import { bookingAvailabilityService } from "./booking-availability.service";

class BookingAvailabilityController {

    async getAvailability(request: NextRequest) {
        try {
            const { searchParams } = new URL(request.url);

            const checkIn = searchParams.get("checkIn");
            const checkOut = searchParams.get("checkOut");

            if (!checkIn || !checkOut) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Check-in and check-out dates are required",
                    },
                    { status: 400 }
                );
            }

            const availability =
                await bookingAvailabilityService.getAvailability(
                    checkIn,
                    checkOut
                );

            return NextResponse.json({
                success: true,
                message: "Room availability fetched successfully",
                data: availability,
            });

        } catch (error) {
            console.error("Room availability error:", error);

            return NextResponse.json(
                {
                    success: false,
                    message: error instanceof Error
                        ? error.message
                        : "Failed to fetch room availability",
                },
                { status: 500 }
            );
        }
    }
}

export const bookingAvailabilityController =
    new BookingAvailabilityController();
