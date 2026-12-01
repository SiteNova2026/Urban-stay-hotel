
import { randomUUID } from "node:crypto";
import { Buffer } from "node:buffer";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { roomImageRepository } from "../room-image/room-image.repository";


const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 10;

const ALLOWED_TYPES = {
    "image/jpeg": {
        extension: ".jpg",
        validate: (buffer: Buffer) =>
            buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff,
    },

    "image/png": {
        extension: ".png",
        validate: (buffer: Buffer) =>
            buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(
                Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
            ),
    },

    "image/webp": {
        extension: ".webp",
        validate: (buffer: Buffer) =>
            buffer.length >= 12 &&
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP",
    },
};

export class RoomImageError extends Error {
    constructor(
        message: string,
        public statusCode: number = 400
    ) {
        super(message);
        this.name = "RoomImageError";
    }
}

class RoomImageService {
    private isValidUuid(value: string) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            value
        );
    }

    // Get room images
    async getImages(roomTypeId: string) {
        if (!this.isValidUuid(roomTypeId)) {
            throw new RoomImageError("Invalid room type ID");
        }

        return roomImageRepository.findAll(roomTypeId);
    }

    // Upload images
    async uploadImages(
        roomTypeId: string,
        files: File[],
        isPrimary: boolean,
        sortOrder: number
    ) {
        if (!this.isValidUuid(roomTypeId)) {
            throw new RoomImageError("Invalid room type ID");
        }

        const roomType = await roomImageRepository.roomTypeExists(
            roomTypeId
        );

        if (!roomType) {
            throw new RoomImageError("Room type not found", 404);
        }

        if (files.length === 0) {
            throw new RoomImageError("Please select at least one image");
        }

        if (files.length > MAX_FILES) {
            throw new RoomImageError("Maximum 10 images allowed per request");
        }

        if (!Number.isInteger(sortOrder) || sortOrder < 0) {
            throw new RoomImageError("Invalid sort order");
        }

        const validatedFiles: {
            buffer: Buffer;
            extension: string;
        }[] = [];

        // Validate all images before saving any files
        for (const file of files) {
            if (file.size === 0 || file.size > MAX_FILE_SIZE) {
                throw new RoomImageError(
                    `${file.name}: Image size must be between 1 byte and 5 MB`
                );
            }

            const imageType =
                ALLOWED_TYPES[file.type as keyof typeof ALLOWED_TYPES];

            if (!imageType) {
                throw new RoomImageError(
                    `${file.name}: Only JPEG, PNG and WebP are allowed`
                );
            }

            const buffer = Buffer.from(await file.arrayBuffer());

            if (!imageType.validate(buffer)) {
                throw new RoomImageError(
                    `${file.name}: Invalid image file`
                );
            }

            validatedFiles.push({
                buffer,
                extension: imageType.extension,
            });
        }

        const uploadDirectory = path.join(
            process.cwd(),
            "public",
            "uploads",
            "rooms",
            roomTypeId
        );

        await mkdir(uploadDirectory, { recursive: true });

        const savedPaths: string[] = [];

        try {
            const imageRecords = [];

            // Save actual image files locally
            for (let index = 0; index < validatedFiles.length; index++) {
                const file = validatedFiles[index];

                const filename = `${randomUUID()}${file.extension}`;

                const filePath = path.join(uploadDirectory, filename);

                const imageUrl =
                    `/uploads/rooms/${roomTypeId}/${filename}`;

                await writeFile(filePath, file.buffer, { flag: "wx" });

                savedPaths.push(filePath);

                imageRecords.push({
                    imageUrl,
                    sortOrder: sortOrder + index,
                });
            }

            // Save image information in PostgreSQL
            return await roomImageRepository.createMany(
                roomTypeId,
                imageRecords,
                isPrimary
            );
        } catch (error) {
            // Remove files if database operation fails
            await Promise.all(
                savedPaths.map(async (filePath) => {
                    try {
                        await unlink(filePath);
                    } catch (cleanupError) {
                        console.error("File cleanup failed:", cleanupError);
                    }
                })
            );

            throw error;
        }
    }

    // Set primary image
    async setPrimary(roomTypeId: string, imageId: string) {
        if (!this.isValidUuid(roomTypeId) ||
            !this.isValidUuid(imageId)) {
            throw new RoomImageError("Invalid ID");
        }

        const image = await roomImageRepository.findById(
            roomTypeId,
            imageId
        );

        if (!image) {
            throw new RoomImageError("Image not found", 404);
        }

        return roomImageRepository.setPrimary(roomTypeId, imageId);
    }

    // Delete image
    async deleteImage(roomTypeId: string, imageId: string) {
        if (!this.isValidUuid(roomTypeId) ||
            !this.isValidUuid(imageId)) {
            throw new RoomImageError("Invalid ID");
        }

        const image = await roomImageRepository.findById(
            roomTypeId,
            imageId
        );

        if (!image) {
            throw new RoomImageError("Image not found", 404);
        }

        const filename = path.basename(image.imageUrl);

        const expectedUrl =
            `/uploads/rooms/${roomTypeId}/${filename}`;

        if (image.imageUrl !== expectedUrl) {
            throw new RoomImageError("Invalid image path", 400);
        }

        // Delete database record and promote another primary if needed
        const deletedImage =
            await roomImageRepository.deleteAndPromote(
                roomTypeId,
                imageId
            );

        if (!deletedImage) {
            throw new RoomImageError("Image not found", 404);
        }

        // Delete actual local file
        const uploadDirectory = path.resolve(
            process.cwd(),
            "public",
            "uploads",
            "rooms",
            roomTypeId
        );

        const filePath = path.resolve(uploadDirectory, filename);

        if (path.dirname(filePath) !== uploadDirectory) {
            throw new RoomImageError("Invalid image path", 400);
        }

        try {
            await unlink(filePath);
        } catch (error) {
            // The database record is already deleted.
            // Log the orphaned file for later cleanup.
            console.error("Could not delete image file:", error);
        }

        return deletedImage;
    }
}

export const roomImageService = new RoomImageService();

