
import { prisma } from "@/lib/prisma";
import { CreateBookingRepositoryInput } from "./booking.types";

class BookingRepository {

    // Find guest by email or phone
    async findGuest(email: string, phone: string) {
        return prisma.guest.findFirst({
            where: {
                OR: [
                    { email },
                    { phone }
                ]
            }
        });
    }

    // Create guest
    async createGuest(data: {
        fullName: string;
        email: string;
        phone: string;
    }) {
        return prisma.guest.create({
            data
        });
    }

    // Find room type
    async findRoomType(id: string) {
        return prisma.roomType.findUnique({
            where: { id }
        });
    }

    // Create booking with inventory locking
    async create(data: CreateBookingRepositoryInput) {

        return prisma.$transaction(async (tx) => {

            // Get unique room type IDs and sort them to avoid deadlocks
            const roomTypeIds = [
                ...new Set(data.rooms.map(room => room.roomTypeId))
            ].sort();

            // Lock room type records until this transaction finishes
            for (const roomTypeId of roomTypeIds) {
                await tx.$queryRaw`
                    SELECT id
                    FROM room_types
                    WHERE id = ${roomTypeId}::uuid
                    FOR UPDATE
                `;
            }

            // Get room type inventory
            const roomTypes = await tx.roomType.findMany({
                where: {
                    id: {
                        in: roomTypeIds
                    },
                    isActive: true
                }
            });

            // Check that every requested room type exists
            for (const roomTypeId of roomTypeIds) {
                const roomType = roomTypes.find(
                    item => item.id === roomTypeId
                );

                if (!roomType) {
                    throw new Error("Room type is unavailable");
                }
            }

            // Find overlapping bookings
            const existingBookings = await tx.booking.findMany({
                where: {
                    checkIn: {
                        lt: data.checkOut
                    },
                    checkOut: {
                        gt: data.checkIn
                    },
                    OR: [
                        {
                            status: {
                                in: ["CONFIRMED", "CHECKED_IN"]
                            }
                        },
                        {
                            status: "PENDING_PAYMENT",
                            paymentType: "OFFLINE"
                        },
                        {
                            status: "PENDING_PAYMENT",
                            paymentType: "ONLINE",
                            expiresAt: {
                                gt: new Date()
                            }
                        }
                    ]
                },
                select: {
                    bookingRooms: {
                        select: {
                            roomTypeId: true
                        }
                    }
                }
            });

            // Count already booked rooms
            const bookedCounts = new Map<string, number>();

            for (const booking of existingBookings) {
                for (const bookingRoom of booking.bookingRooms) {

                    const currentCount =
                        bookedCounts.get(bookingRoom.roomTypeId) ?? 0;

                    bookedCounts.set(
                        bookingRoom.roomTypeId,
                        currentCount + 1
                    );
                }
            }

            // Count requested rooms by room type
            const requestedCounts = new Map<string, number>();

            for (const room of data.rooms) {
                const currentCount =
                    requestedCounts.get(room.roomTypeId) ?? 0;

                requestedCounts.set(
                    room.roomTypeId,
                    currentCount + 1
                );
            }

            // Final availability validation inside transaction
            for (const [roomTypeId, requestedCount] of requestedCounts) {

                const roomType = roomTypes.find(
                    item => item.id === roomTypeId
                );

                if (!roomType) {
                    throw new Error("Room type is unavailable");
                }

                const bookedRooms =
                    bookedCounts.get(roomTypeId) ?? 0;

                const availableRooms =
                    roomType.totalRooms - bookedRooms;

                if (requestedCount > availableRooms) {
                    throw new Error(
                        `Only ${Math.max(availableRooms, 0)} ${roomType.name} room(s) available`
                    );
                }
            }

            // Create booking only after inventory validation
            return tx.booking.create({
                data: {
                    bookingNumber: data.bookingNumber,

                    guestName: data.guest.fullName,
                    guestEmail: data.guest.email,
                    guestPhone: data.guest.phone,

                    checkIn: data.checkIn,
                    checkOut: data.checkOut,

                    paymentType: data.paymentType,

                    subtotal: data.subtotal,
                    discountAmount: data.discountAmount,
                    taxAmount: data.taxAmount,
                    totalAmount: data.totalAmount,
                    couponCode: data.couponCode,

                    specialRequests: data.specialRequests,

                    requiresGstInvoice: data.requiresGstInvoice,
                    gstin: data.gstin,
                    businessName: data.businessName,
                    billingAddress: data.billingAddress,
                    expiresAt: data.paymentType === "ONLINE"
                        ? new Date(Date.now() + 15 * 60 * 1000)
                        : null,

                    guest: {
                        create: {
                            fullName: data.guest.fullName,
                            email: data.guest.email,
                            phone: data.guest.phone
                        }
                    },

                    bookingRooms: {
                        create: data.rooms
                    }
                },

                include: {
                    guest: true,
                    bookingRooms: {
                        include: {
                            roomType: true
                        }
                    }
                }
            });

        });
    }

    // Find booking by ID
    async findById(id: string) {
        return prisma.booking.findUnique({
            where: { id },
            include: {
                guest: true,
                bookingRooms: {
                    include: {
                        roomType: true,
                        assignedRoom: true
                    }
                },
                payments: true
            }
        });
    }

    // Find booking by booking number
    async findByBookingNumber(bookingNumber: string) {
        return prisma.booking.findUnique({
            where: { bookingNumber },
            include: {
                guest: true,
                bookingRooms: {
                    include: {
                        roomType: true,
                        assignedRoom: true
                    }
                },
                payments: true
            }
        });
    }

    // Find all bookings
    async findAll() {
        return prisma.booking.findMany({
            include: {
                guest: true,
                bookingRooms: {
                    include: {
                        roomType: true,
                        assignedRoom: true
                    }
                },
                payments: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });
    }
}

export const bookingRepository = new BookingRepository();
