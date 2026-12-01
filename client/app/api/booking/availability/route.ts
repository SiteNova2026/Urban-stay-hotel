import { NextRequest } from "next/server";
import { bookingAvailabilityController } from "../../../../modules/booking/booking-availability.controller";

export async function GET(request: NextRequest) {
    return bookingAvailabilityController.getAvailability(request);
}