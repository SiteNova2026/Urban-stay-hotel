import { NextRequest, NextResponse } from "next/server";
import { roomController } from "../../../../modules/room/room.controller";
import { createRoomSchema } from "../../../../modules/room/room.validation";
import { HttpStatus } from "../../../../utils/constants/http-status"

export async function GET() {
    try {
        const getrooms = await roomController.getAllRoom();
        return NextResponse.json({
            success: true,
            message: "Rooms fetched successfully",
            data: getrooms,
        },
            {
                status: HttpStatus.OK,
            }
    )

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

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const validation = createRoomSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Validation failed",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: HttpStatus.UNPROCESSABLE_ENTITY }
            );
        }

        const rooms = await roomController.createRoom(validation.data);
        return NextResponse.json(
            {
                success: true,
                message: "Room created successfully",
                data: rooms,
            },
            {
                status: HttpStatus.CREATED,
            }
        );

    } catch (error) {
        console.error("Create room error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Failed to create room",
            },
            { status: HttpStatus.INTERNAL_SERVER_ERROR }
        );
    }
    
}

    
