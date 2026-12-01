
import { bookingAvailabilityRepository } from "./booking-availability.repository";

class BookingAvailabilityService {

    async getAvailability(checkInDate: string, checkOutDate: string) {

        const checkIn = new Date(`${checkInDate}T00:00:00.000Z`);
        const checkOut = new Date(`${checkOutDate}T00:00:00.000Z`);

        if (
            Number.isNaN(checkIn.getTime()) ||
            Number.isNaN(checkOut.getTime())
        ) {
            throw new Error("Invalid check-in or check-out date");
        }

        if (checkOut <= checkIn) {
            throw new Error("Check-out must be after check-in");
        }

        const [roomTypes, bookedCounts] = await Promise.all([
            bookingAvailabilityRepository.findActiveRoomTypes(),
            bookingAvailabilityRepository.findBookedRoomCounts(
                checkIn,
                checkOut
            ),
        ]);

        return roomTypes.map((roomType) => {

            const bookedRooms = bookedCounts.get(roomType.id) ?? 0;

            const availableRooms = Math.max(
                roomType.totalRooms - bookedRooms,
                0
            );

            return {
                roomTypeId: roomType.id,
                roomTypeName: roomType.name,
                maxOccupancy: roomType.maxOccupancy,

                totalRooms: roomType.totalRooms,
                bookedRooms,
                availableRooms,

                priceForOne: Number(roomType.priceForOne),
                priceForTwo: roomType.priceForTwo === null
                    ? null
                    : Number(roomType.priceForTwo),

                priceForThree: roomType.priceForThree === null
                    ? null
                    : Number(roomType.priceForThree),
            };
        });
    }
}

export const bookingAvailabilityService =
    new BookingAvailabilityService();
