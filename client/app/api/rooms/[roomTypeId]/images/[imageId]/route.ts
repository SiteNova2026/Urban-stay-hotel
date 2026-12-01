
import { NextRequest } from "next/server";
import roomImageController from "../../../../../../modules/room-image/room-image.controller";

export const runtime = "nodejs";

type RouteContext = {
    params: Promise<{
        roomTypeId: string;
        imageId: string;
    }>;
};

export async function PUT(
    request: NextRequest,
    { params }: RouteContext
) {
    const { roomTypeId, imageId } = await params;

    return roomImageController.setPrimary(roomTypeId, imageId);
}

export async function DELETE(
    request: NextRequest,
    { params }: RouteContext
) {
    const { roomTypeId, imageId } = await params;

    return roomImageController.deleteImage(roomTypeId, imageId);
}
