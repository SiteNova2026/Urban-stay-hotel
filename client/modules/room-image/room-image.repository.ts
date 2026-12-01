
import { prisma } from "@/lib/prisma";

export type CreateRoomImageInput = {
    imageUrl: string;
    sortOrder: number;
};

class RoomImageRepository {
    // Check whether room type exists
    async roomTypeExists(roomTypeId: string) {
        return prisma.roomType.findUnique({
            where: { id: roomTypeId },
            select: { id: true },
        });
    }

    // Get all images of a room type
    async findAll(roomTypeId: string) {
        return prisma.roomImage.findMany({
            where: { roomTypeId },
            orderBy: [
                { sortOrder: "asc" },
                { createdAt: "asc" },
            ],
        });
    }

    // Find one image
    async findById(roomTypeId: string, imageId: string) {
        return prisma.roomImage.findFirst({
            where: {
                id: imageId,
                roomTypeId,
            },
        });
    }

    // Create multiple image records
    async createMany(
        roomTypeId: string,
        images: CreateRoomImageInput[],
        isPrimary: boolean
    ) {
        return prisma.$transaction(async (tx) => {
            const existingPrimary = await tx.roomImage.findFirst({
                where: {
                    roomTypeId,
                    isPrimary: true,
                },
                select: { id: true },
            });

            if (isPrimary) {
                await tx.roomImage.updateMany({
                    where: { roomTypeId },
                    data: { isPrimary: false },
                });
            }

            const makeFirstPrimary = !existingPrimary && !isPrimary;

            const createdImages = [];

            for (let index = 0; index < images.length; index++) {
                const image = images[index];

                const record = await tx.roomImage.create({
                    data: {
                        roomTypeId,
                        imageUrl: image.imageUrl,
                        sortOrder: image.sortOrder,
                        isPrimary:
                            (isPrimary || makeFirstPrimary) && index === 0,
                    },
                });

                createdImages.push(record);
            }

            return createdImages;
        });
    }

    // Change primary image
    async setPrimary(roomTypeId: string, imageId: string) {
        return prisma.$transaction(async (tx) => {
            await tx.roomImage.updateMany({
                where: { roomTypeId },
                data: { isPrimary: false },
            });

            return tx.roomImage.update({
                where: { id: imageId },
                data: { isPrimary: true },
            });
        });
    }

    // Delete image and promote another if necessary
    async deleteAndPromote(roomTypeId: string, imageId: string) {
        return prisma.$transaction(async (tx) => {
            const image = await tx.roomImage.findFirst({
                where: { id: imageId, roomTypeId },
            });

            if (!image) {
                return null;
            }

            await tx.roomImage.delete({
                where: { id: imageId },
            });

            if (image.isPrimary) {
                const nextImage = await tx.roomImage.findFirst({
                    where: { roomTypeId },
                    orderBy: [
                        { sortOrder: "asc" },
                        { createdAt: "asc" },
                    ],
                });

                if (nextImage) {
                    await tx.roomImage.update({
                        where: { id: nextImage.id },
                        data: { isPrimary: true },
                    });
                }
            }

            return image;
        });
    }
}

export const roomImageRepository = new RoomImageRepository();
