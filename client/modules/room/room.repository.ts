import { prisma } from "../../lib/prisma"

class RoomRepository {
    async findAllActive() {
        return prisma.roomType.findMany({
            where: {
                isActive: true,
            },
            orderBy: {
                name: "asc",
            },
        });
    }

    async findActiveById(id: string) {
        return prisma.roomType.findFirst({
            where: {
                id,
                isActive: true,
            },
        });
    }

    // Find all room types (including inactive)
    async findAll(){
        return prisma.roomType.findMany({
            orderBy:{name:"asc"}
        })
    }

    // Find room by ID
    async findAllId(id:string) {
        return prisma.roomType.findUnique({
          where:{id}
        });
    }

    //Create Room

    async create(data:any){
        return prisma.roomType.create({
            data
        });

    }

    //Update Room
    async update(id:string,data:any){
        return prisma.roomType.update({
           where:{id} ,
           data
        })
    }

    //Delete  Room
    async delete(id:string){
        return prisma.roomType.delete({
            where:{id}
        })
    }


}

export const roomRepository = new RoomRepository();