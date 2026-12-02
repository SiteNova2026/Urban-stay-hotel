import { NextRequest, NextResponse } from "next/server";
import { roomController } from "@/modules/room/room.controller";
import { HttpStatus } from "@/utils/constants/http-status";
import { z } from "zod";

const roomIdSchema = z.string().uuid();

type RouteContext = {
    params: Promise<{ roomTypeId: string }>;
};

// GET /api/rooms/:roomTypeId
export async function GET(request: NextRequest, { params }: RouteContext) {
    try {
        const { roomTypeId } = await params;
        if (!roomIdSchema.safeParse(roomTypeId).success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid room ID",
                    status: HttpStatus.BAD_REQUEST
                }
            );
        }
        const room = await roomController.getActiveRoomById(roomTypeId);
        return NextResponse.json(
            {
                success: true,
                message: "Room fetched successfully",
                data: room,
                status: HttpStatus.OK
            }
        );
    } catch (error) {
        console.error("Get rooms error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch rooms",
            },
            { status: HttpStatus.INTERNAL_SERVER_ERROR }
        );
    }
}