
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

import { readFileSync } from "node:fs";
import path from "node:path";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

interface RoomData {
    name: string;
    maxOccupancy: number;
    totalRooms: number;
    priceForOne: number;
    priceForTwo: number | null;
    priceForThree: number | null;
    extraPersonCharge: number;
    description: string;
}

async function main() {
    const filePath = path.join(
        process.cwd(),
        "utils",
        "json",
        "room.data.json"
    );

    const fileContent = readFileSync(filePath, "utf-8");
    const data: { rooms: RoomData[] } = JSON.parse(fileContent);

    for (const room of data.rooms) {
        const roomData = {
            maxOccupancy: room.maxOccupancy,
            totalRooms: room.totalRooms,
            priceForOne: room.priceForOne,
            priceForTwo: room.priceForTwo,
            priceForThree: room.priceForThree,
            extraPersonCharge: room.extraPersonCharge,
            description: room.description,
        };

        await prisma.roomType.upsert({
            where: {
                name: room.name,
            },

            update: roomData,

            create: {
                name: room.name,
                ...roomData,
            },
        });

        console.log(`Processeds: ${room.name}`);
    }

    console.log("Room seeding completed.");
}

main()
    .catch((error) => {
        console.error("Room seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
