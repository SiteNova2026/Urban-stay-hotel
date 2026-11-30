import { roomInventoryService } from "../../modules/room-inventory/room-inventory.service";
import { CreateRoomInput, UpdateRoomInput } from "../../modules/room-inventory/room-inventory.types";

class RoomInventoryController {

    async getAllRooms() {
        return roomInventoryService.getAllRooms();
    }

    async getRoomById(id: string) {
        return roomInventoryService.getRoomById(id);
    }

    async createRoom(data: CreateRoomInput) {
        return roomInventoryService.createRoom(data);
    }

    async updateRoom(id: string, data: UpdateRoomInput) {
        return roomInventoryService.updateRoom(id, data);
    }

    async deleteRoom(id: string) {
        return roomInventoryService.deleteRoom(id);
    }
}

export const roomInventoryController = new RoomInventoryController();