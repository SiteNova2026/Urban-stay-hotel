import { z } from "zod";


export const createRoomInSchema = z.object({
    roomNumber: z.string().min(1),
    roomTypeId: z.string().uuid(),
    floor: z.number().int().nullable().optional(),
    isActive: z.boolean().optional(),
});

export const updateRoomInSchema = createRoomInSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field is required to update",
    }
);
