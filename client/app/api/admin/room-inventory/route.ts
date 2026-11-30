import { NextResponse } from "next/server";
import { roomInventoryController } from "../../../../modules/room-inventory/room-inventory.controller";
import { createRoomInSchema } from "../../../../modules/room-inventory/room-inventory.validation";
import { HttpStatus } from "../../../../utils/constants/http-status";


export async function GET() {
    try {
        const rooms = await roomInventoryController.getAllRooms();

        return NextResponse.json({
            success: true,
            message: "Rooms fetched successfully",
            data: rooms,
        }, { status: HttpStatus.OK });

    } catch (error) {
        return NextResponse.json({
            success: false,
            message: "Failed to fetch rooms",
        }, { status: HttpStatus.INTERNAL_SERVER_ERROR });
    }
}

export async function POST(request: Request) {
    try {
        const body: unknown = await request.json();

        const validation = createRoomInSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten(),
            }, { status: HttpStatus.BAD_REQUEST });
        }

        const room = await roomInventoryController.createRoom(validation.data);

        return NextResponse.json({
            success: true,
            message: "Room created successfully",
            data: room,
        }, { status: HttpStatus.CREATED });

    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to create room";

        return NextResponse.json({
            success: false,
            message,
        }, { status: HttpStatus.BAD_REQUEST });
    }
}