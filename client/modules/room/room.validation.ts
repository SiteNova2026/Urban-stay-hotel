import { z } from "zod";

export const createRoomSchema = z.object({
    name: z.string().trim().min(2).max(150),

    maxOccupancy: z.number().int().min(1),

    totalRooms: z.number().int().min(0),

    priceForOne: z.number().min(0),

    priceForTwo: z.number().min(0).nullable().optional(),

    priceForThree: z.number().min(0).nullable().optional(),

    extraPersonCharge: z.number().min(0).default(0),

    description: z.string().nullable().optional(),

    isActive: z.boolean().default(true),
});

export const updateRoomSchema = createRoomSchema.partial().refine(
    (data)=>Object.keys(data).length > 0,
    {
        message: "At least one field is required to update",
    }
);

