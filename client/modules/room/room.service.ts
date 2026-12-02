import { roomRepository } from "../../modules/room/room.repository"

class RoomService{

    async getAllActiveRoom(){
        return roomRepository.findAllActive();
    }

    async getActiveRoomById(id: string){
        const room = await roomRepository.findActiveById(id);
        if (!room){
            throw new Error("The Room is not found");
        }
        return room;

    }

    async getAllRooms(){
        return roomRepository.findAll();
    }

    async getAllRoomsByID(id:string){
        const roomId = await roomRepository.findAllId(id)
        if (roomId){
            throw new Error("Room type not found");
        }
        return roomId;
    }

    async createRooms(data:any){
        return roomRepository.create(data);
    }

    async updateRooms(id:string,data: any) {
        return roomRepository.update(id, data);
    }
    async deleteRooms(id: string){
        return roomRepository.delete(id);
    }

}


export const roomService = new RoomService();