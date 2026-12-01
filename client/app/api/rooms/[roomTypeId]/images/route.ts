
import { NextRequest } from "next/server";
import roomImageController from "../../../../../modules/room-image/room-image.controller";

type RouteContext = {
    params: Promise<{
        roomTypeId: string;
    }>;
};

export async function GET(
    request: NextRequest,
    { params }: RouteContext
) {
    const { roomTypeId } = await params;

    return roomImageController.getImages(roomTypeId);
}

export async function POST(
    request: NextRequest,
    { params }: RouteContext
) {
    const { roomTypeId } = await params;

    return roomImageController.uploadImages(request, roomTypeId);
}
