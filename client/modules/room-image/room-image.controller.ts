
import { NextRequest, NextResponse } from "next/server";

import { roomImageService, RoomImageError } from "./room-image.service";

class RoomImageController {
    private handleError(error: unknown) {
        console.error("Room image controller error:", error);

        if (error instanceof RoomImageError) {
            return NextResponse.json(
                {
                    success: false,
                    message: error.message,
                },
                { status: error.statusCode }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong",
            },
            { status: 500 }
        );
    }

    // GET: List room images
    async getImages(roomTypeId: string) {
        try {
            const images = await roomImageService.getImages(roomTypeId);

            return NextResponse.json({
                success: true,
                message: "Room images fetched successfully",
                data: images,
            });
        } catch (error) {
            return this.handleError(error);
        }
    }

    // POST: Upload images
    async uploadImages(
        request: NextRequest,
        roomTypeId: string
    ) {
        try {
            const formData = await request.formData();

            const files = [
                ...formData.getAll("files"),
                ...formData.getAll("file"),
            ].filter(
                (item): item is File => item instanceof File
            );

            const isPrimary = formData.get("isPrimary") === "true";

            const sortOrderValue = formData.get("sortOrder");

            const sortOrder =
                sortOrderValue === null
                    ? 0
                    : Number(sortOrderValue);

            const images = await roomImageService.uploadImages(
                roomTypeId,
                files,
                isPrimary,
                sortOrder
            );

            return NextResponse.json(
                {
                    success: true,
                    message: "Room images uploaded successfully",
                    data: images,
                },
                { status: 201 }
            );
        } catch (error) {
            return this.handleError(error);
        }
    }

    // PUT: Set primary image
    async setPrimary(roomTypeId: string, imageId: string) {
        try {
            const image = await roomImageService.setPrimary(
                roomTypeId,
                imageId
            );

            return NextResponse.json({
                success: true,
                message: "Primary image updated successfully",
                data: image,
            });
        } catch (error) {
            return this.handleError(error);
        }
    }

    // DELETE: Delete image
    async deleteImage(roomTypeId: string, imageId: string) {
        try {
            await roomImageService.deleteImage(roomTypeId, imageId);

            return NextResponse.json({
                success: true,
                message: "Room image deleted successfully",
            });
        } catch (error) {
            return this.handleError(error);
        }
    }
}

export default new RoomImageController();
