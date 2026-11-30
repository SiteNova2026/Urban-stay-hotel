import { NextRequest, NextResponse } from "next/server";
import { roomController } from "../../../../../modules/room/room.controller";
import { HttpStatus } from "../../../../../utils/constants/http-status";
import { updateRoomSchema } from "../../../../../modules/room/room.validation";
import { z } from "zod";

const roomIdSchema = z.string().uuid();

type RouteContext = {
    params: Promise<{ id: string }>;
};

// GET /api/admin/rooms/:id
export async function GET(request: NextRequest, { params }: RouteContext) {
    try {
        const { id } = await params;
        if (!roomIdSchema.safeParse(id).success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid room ID",
                    status: HttpStatus.BAD_REQUEST
                }
            );
        }
        const room = await roomController.getRoomById(id);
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
// PUT /api/admin/rooms/:id
export async function PUT(request: NextRequest, { params }: RouteContext) {
    try {
        const { id } = await params;
        if (!roomIdSchema.safeParse(id).success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid room ID",
                    status: HttpStatus.BAD_REQUEST
                }
            );
        }
        const body: unknown = await request.json();
        const validation = updateRoomSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Validation failed",
                    errors: validation.error.flatten(),
                },
                { status: HttpStatus.UNPROCESSABLE_ENTITY }
            );
        }

        const room = await roomController.updateRoom(id, validation.data);
        return NextResponse.json({
            success: true,
            message: "Room updated successfully",
            data: room,
        });

    } catch (error) {
        return NextResponse.json(
            { success: false, message: "Failed to update room" },
            { status: HttpStatus.INTERNAL_SERVER_ERROR }
        );

    }
}
// DELETE /api/admin/rooms/:id
export async function DELETE(request: NextRequest, { params }: RouteContext) {
    try {
        const { id } = await params;

        if (!roomIdSchema.safeParse(id).success) {
            return NextResponse.json(
                { success: false, message: "Invalid room ID" },
                { status: HttpStatus.BAD_REQUEST }
            );
        }
        await roomController.deleteRoom(id);

        return NextResponse.json({
            success: true,
            message: "Room deleted successfully",
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, message: "Failed to delete room" },
            { status: HttpStatus.INTERNAL_SERVER_ERROR }
        );
    }

}

