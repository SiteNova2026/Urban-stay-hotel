
import { z } from "zod";

export const createBookingSchema = z.object({
    guest: z.object({
        fullName: z.string().min(2, "Name is required"),
        email: z.string().email("Invalid email address"),
        phone: z.string().min(10, "Phone number must be at least 10 digits"),
    }),

    checkIn: z.string().date("Invalid check-in date"),
    checkOut: z.string().date("Invalid check-out date"),

    rooms: z.array(
        z.object({
            roomTypeId: z.string().uuid("Invalid room type ID"),
            adults: z.number().int().min(1, "At least one adult is required"),
            childAges: z.array(
                z.number().int().min(0).max(12)
            ).default([]),
        })
    ).min(1, "At least one room is required"),

    paymentType: z.enum(["ONLINE", "OFFLINE"]),

    specialRequests: z.string().optional(),

    requiresGstInvoice: z.boolean().default(false),
    gstin: z.string().optional(),
    businessName: z.string().optional(),
    billingAddress: z.string().optional(),

    couponCode: z.string().optional(),
});

export type CreateBookingValidation = z.infer<typeof createBookingSchema>;
