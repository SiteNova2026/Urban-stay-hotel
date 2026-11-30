import { prisma } from "@/lib/prisma";
import { UpdateRoomInput } from "./room-inventory.types";


class RoomInventoryRepository {
    async findall(){
        return prisma.room.findMany({
            include:{
                roomType: true,
            },
            orderBy:{
                roomNumber:"asc",
            }
        })
    }
    async findById(id:string){
        return prisma.room.findUnique({
            where: { id },
            include:{
                roomType: true,
            },
        })
    }

    async findByRoomNumber(roomNumber:string){
        return prisma.room.findUnique({
            where: {roomNumber}
        });
    }
    async create(data: { roomNumber: string; roomTypeId: string; floor?: number | null; isActive?: boolean; }){
        return prisma.room.create({data})
    }

    async update(id: string, data: UpdateRoomInput) {
        return prisma.room.update({ where: { id }, data });

    }

    async delete(id:string){
        return prisma.room.delete({ where: { id }});
    }


}

export const roomInventoryRepository = new RoomInventoryRepository();