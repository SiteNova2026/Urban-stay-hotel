import { NextResponse } from "next/server";
import { roomInventoryController } from "../../../../../modules/room-inventory/room-inventory.controller";
import { updateRoomInSchema } from "../../../../../modules/room-inventory/room-inventory.validation";
import { HttpStatus } from "../../../../../utils/constants/http-status";


type RouteContext = {
    params: Promise<{ id: string }>;
};

// GET - Get room by ID
export async function GET(
    request: Request,
    { params }: RouteContext
) {
    try {
        const { id } = await params;

        const room = await roomInventoryController.getRoomById(id);

        return NextResponse.json({
            success: true,
            message: "Room fetched successfully",
            data: room,
        }, { status: HttpStatus.OK });

    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to fetch room";

        return NextResponse.json({
            success: false,
            message,
        }, { status: HttpStatus.NOT_FOUND });
    }
}

// PUT - Update room
export async function PUT(
    request: Request,
    { params }: RouteContext
) {
    try {
        const { id } = await params;
        const body: unknown = await request.json();

        const validation = updateRoomInSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json({
                success: false,
                message: "Validation failed",
                errors: validation.error.flatten(),
            }, { status: HttpStatus.BAD_REQUEST });
        }

        const room = await roomInventoryController.updateRoom(
            id,
            validation.data
        );

        return NextResponse.json({
            success: true,
            message: "Room updated successfully",
            data: room,
        }, { status: HttpStatus.OK });

    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to update room";

        return NextResponse.json({
            success: false,
            message,
        }, { status: HttpStatus.BAD_REQUEST });
    }
}

// DELETE - Delete room
export async function DELETE(
    request: Request,
    { params }: RouteContext
) {
    try {
        const { id } = await params;

        await roomInventoryController.deleteRoom(id);

        return NextResponse.json({
            success: true,
            message: "Room deleted successfully",
        }, { status: 200 });

    } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to delete room";

        return NextResponse.json({
            success: false,
            message,
        }, { status: HttpStatus.BAD_REQUEST });
    }
}