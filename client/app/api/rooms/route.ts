import { NextResponse } from "next/server";
import { roomController } from "../../../modules/room/room.controller";
import { HttpStatus } from "../../../utils/constants/http-status"

export async function GET() {
    try{
        const rooms = await roomController.getAllActiveRooms();
       
        return NextResponse.json({
            success: true,
            message:"Rooms fetched successfully",
            data: rooms
        },{
            status: HttpStatus.OK
        }
    );

    }
    catch(error){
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
