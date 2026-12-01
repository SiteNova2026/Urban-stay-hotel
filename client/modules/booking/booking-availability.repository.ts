
import { prisma } from "@/lib/prisma";

class BookingAvailabilityRepository {

    async findBookedRoomCounts(
        checkIn: Date,
        checkOut: Date
    ) {
        const bookings = await prisma.booking.findMany({
            where: {
                checkIn: {
                    lt: checkOut,
                },
                checkOut: {
                    gt: checkIn,
                },
                OR: [
                    {
                        status: {
                            in: ["CONFIRMED", "CHECKED_IN"],
                        },
                    },
                    {
                        status: "PENDING_PAYMENT",
                        paymentType: "OFFLINE",
                    },
                    {
                        status: "PENDING_PAYMENT",
                        paymentType: "ONLINE",
                        expiresAt: {
                            gt: new Date(),
                        },
                    },
                ],
            },
            select: {
                bookingRooms: {
                    select: {
                        roomTypeId: true,
                    },
                },
            },
        });

        const bookedCounts = new Map<string, number>();

        for (const booking of bookings) {
            for (const bookingRoom of booking.bookingRooms) {
                const roomTypeId = bookingRoom.roomTypeId;

                const currentCount = bookedCounts.get(roomTypeId) ?? 0;

                bookedCounts.set(roomTypeId, currentCount + 1);
            }
        }

        return bookedCounts;
    }

    async findActiveRoomTypes() {
        return prisma.roomType.findMany({
            where: {
                isActive: true,
            },
            orderBy: {
                name: "asc",
            },
            select: {
                id: true,
                name: true,
                maxOccupancy: true,
                totalRooms: true,
                priceForOne: true,
                priceForTwo: true,
                priceForThree: true,
            },
        });
    }
}

export const bookingAvailabilityRepository = new BookingAvailabilityRepository();
