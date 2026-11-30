import { roomService } from "../room/room.service"
import { CreateRoomInput, UpdateRoomInput } from "../room/room.types";

class RoomController{
    async getAllActiveRooms(){
        return roomService.getAllActiveRoom();
    }
    async getActiveRoomById(id:string){
        return roomService.getActiveRoomById(id);
    }
    async getAllRoom(){
        return roomService.getAllRooms();
    }
    async getRoomById(id:string){
        return roomService.getAllRoomsByID(id)
    }
    async createRoom(data: CreateRoomInput){
        return roomService.createRooms(data);
    }

    async updateRoom(id: string, data: UpdateRoomInput) {
        return roomService.updateRooms(id,data);
    }

    async deleteRoom(id: string) {
        return roomService.deleteRooms(id);
    }

}

export const roomController = new RoomController();

