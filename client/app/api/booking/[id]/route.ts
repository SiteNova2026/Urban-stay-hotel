import { bookingController } from "../../../../modules/booking/booking.controller";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

export async function GET(
    request: Request,
    { params }: RouteContext
) {
    const { id } = await params;

    return bookingController.findById(id);
}