import { NextRequest } from "next/server";
import { bookingController } from "../../../modules/booking/booking.controller";

export async function POST(request: NextRequest) {
    return bookingController.create(request);
}

export async function GET() {
    return bookingController.findAll();
}