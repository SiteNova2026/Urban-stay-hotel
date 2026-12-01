import { roomInventoryRepository } from "../room-inventory/room-inventory.repository"
import { CreateRoomInput, UpdateRoomInput } from "../room-inventory/room-inventory.types"

class RoomInventoryService {
    async getAllRooms(){
        return roomInventoryRepository.findall();
    }
    async getRoomById(id:string){
        const room = await roomInventoryRepository.findById(id);
        if (!room){
            throw new Error("Room not found");            
        }
        return room;
    }
    async createRoom(data: CreateRoomInput){
        const existingRoom = await roomInventoryRepository.findByRoomNumber(data.roomNumber)
        if (existingRoom){
            throw new Error("Room number already exists");
        }
        return roomInventoryRepository.create(data);
    }

    async updateRoom(id: string, data: UpdateRoomInput) {
        const Room = await roomInventoryRepository.findById(id);

        if (!Room) {
            throw new Error("Room not found");
        }
        if(data.roomNumber){
            const existingRoom = await roomInventoryRepository.findByRoomNumber(data.roomNumber)
        
        if (existingRoom && existingRoom.id !==id ){
            throw new Error("Room number already exists");
        }
     }
        return roomInventoryRepository.update(id, data);
    }

    async deleteRoom(id: string) {
        const room = await roomInventoryRepository.findById(id);

        if (!room) {
            throw new Error("Room not found");
        }

        return roomInventoryRepository.delete(id);
    }

  
}

export const roomInventoryService = new RoomInventoryService();