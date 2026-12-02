
import { randomUUID } from "crypto";
import { bookingRepository } from "./booking.repository";
import { bookingAvailabilityService } from "./booking-availability.service";
import { sendBookingReceiptEmail } from "@/lib/receipt-email";

import {
    CreateBookingInput,
    CreateBookingRepositoryInput,
    BookingPriceDetails,
} from "./booking.types";

class BookingService {

    // Calculate number of nights
    private calculateNights(checkIn: Date, checkOut: Date): number {
        const difference = checkOut.getTime() - checkIn.getTime();

        return difference / (1000 * 60 * 60 * 24);
    }

    // Get room price based on adult count
    private getRoomPrice(roomType: {
        priceForOne: unknown;
        priceForTwo: unknown;
        priceForThree: unknown;
    }, adults: number): number {

        let price: unknown;

        if (adults === 1) {
            price = roomType.priceForOne;
        } else if (adults === 2) {
            price = roomType.priceForTwo;
        } else if (adults === 3) {
            price = roomType.priceForThree;
        } else {
            throw new Error("Invalid adult count");
        }

        if (price === null || price === undefined) {
            throw new Error("Room price is not configured");
        }

        return Number(price);
    }

    // Calculate booking price
    async calculatePrice(
        data: CreateBookingInput
    ): Promise<BookingPriceDetails> {

        const checkIn = new Date(`${data.checkIn}T00:00:00.000Z`);
        const checkOut = new Date(`${data.checkOut}T00:00:00.000Z`);

        const nights = this.calculateNights(checkIn, checkOut);

        if (nights <= 0) {
            throw new Error("Check-out must be after check-in");
        }

        let subtotal = 0;

        for (const room of data.rooms) {

            const roomType = await bookingRepository.findRoomType(
                room.roomTypeId
            );

            if (!roomType || !roomType.isActive) {
                throw new Error("Room type is unavailable");
            }

            const chargeableChildren = room.childAges.filter(
                age => age > 8
            ).length;

            const occupancy = room.adults + room.childAges.length;

            if (occupancy > roomType.maxOccupancy) {
                throw new Error(
                    `Maximum occupancy exceeded for ${roomType.name}`
                );
            }

            const roomPrice = this.getRoomPrice(
                roomType,
                room.adults
            );

            const extraBedPrice =
                chargeableChildren * Number(roomType.extraPersonCharge);

            const totalPerNight = roomPrice + extraBedPrice;

            subtotal += totalPerNight * nights;
        }

        const couponCode = data.couponCode?.trim().toUpperCase();
        if (couponCode && couponCode !== "URBAN10") {
            throw new Error("Invalid coupon code");
        }

        const discountAmount = couponCode
            ? Math.round(subtotal * 0.1)
            : 0;
        const taxAmount = Math.round((subtotal - discountAmount) * 0.18);

        const totalAmount =
            subtotal - discountAmount + taxAmount;

        return {
            nights,
            subtotal,
            discountAmount,
            taxAmount,
            totalAmount,
        };
    }

    // Create booking
    async create(data: CreateBookingInput) {

        const checkIn = new Date(`${data.checkIn}T00:00:00.000Z`);
        const checkOut = new Date(`${data.checkOut}T00:00:00.000Z`);
        await this.validateRoomAvailability(
            data.checkIn,
            data.checkOut,
            data.rooms
        );

        const priceDetails = await this.calculatePrice(data);

        const rooms: CreateBookingRepositoryInput["rooms"] = [];

        for (const room of data.rooms) {

            const roomType = await bookingRepository.findRoomType(
                room.roomTypeId
            );

            if (!roomType) {
                throw new Error("Room type not found");
            }

            const chargeableChildren = room.childAges.filter(
                age => age > 8
            ).length;

            const roomPrice = this.getRoomPrice(
                roomType,
                room.adults
            );

            const totalPrice =
                (roomPrice + chargeableChildren * Number(roomType.extraPersonCharge))
                * priceDetails.nights;

            rooms.push({
                roomTypeId: room.roomTypeId,
                roomTypeName: roomType.name,
                adults: room.adults,
                childAges: room.childAges,
                pricePerNight:
                    roomPrice + chargeableChildren * Number(roomType.extraPersonCharge),
                totalPrice,
            });
        }

        const bookingData: CreateBookingRepositoryInput = {
            bookingNumber: `US-${randomUUID().slice(0, 8).toUpperCase()}`,

            guest: data.guest,

            checkIn,
            checkOut,

            paymentType: data.paymentType,

            subtotal: priceDetails.subtotal,
            discountAmount: priceDetails.discountAmount,
            taxAmount: priceDetails.taxAmount,
            totalAmount: priceDetails.totalAmount,
            couponCode: data.couponCode?.trim().toUpperCase(),

            specialRequests: data.specialRequests,

            requiresGstInvoice: data.requiresGstInvoice ?? false,
            gstin: data.gstin,
            businessName: data.businessName,
            billingAddress: data.billingAddress,

            rooms,
        };

        const booking = await bookingRepository.create(bookingData);
        let receiptEmailSent: boolean | null = null;

        if (booking.paymentType === "OFFLINE") {
            const groupedRooms = new Map<string, { quantity: number; amount: number }>();
            for (const room of booking.bookingRooms) {
                const current = groupedRooms.get(room.roomTypeName) ?? { quantity: 0, amount: 0 };
                current.quantity += 1;
                current.amount += Number(room.totalPrice);
                groupedRooms.set(room.roomTypeName, current);
            }

            try {
                receiptEmailSent = await sendBookingReceiptEmail({
                    bookingNumber: booking.bookingNumber,
                    guestName: booking.guestName,
                    guestEmail: booking.guestEmail,
                    checkIn: booking.checkIn.toISOString().slice(0, 10),
                    checkOut: booking.checkOut.toISOString().slice(0, 10),
                    rooms: Array.from(groupedRooms, ([name, details]) => ({ name, ...details })),
                    subtotal: Number(booking.subtotal),
                    discountAmount: Number(booking.discountAmount),
                    taxAmount: Number(booking.taxAmount),
                    totalAmount: Number(booking.totalAmount),
                    paymentStatus: "UNPAID",
                    paymentMethod: "Pay at Hotel",
                    paidAmount: 0,
                    balanceDue: Number(booking.totalAmount),
                });
            } catch (error) {
                console.error("Booking receipt email failed:", error);
            }
        }

        return { ...booking, receiptEmailSent };
    }
    private async validateRoomAvailability(
        checkIn: string,
        checkOut: string,
        requestedRooms: CreateBookingInput["rooms"]
    ) {
        const availability =
            await bookingAvailabilityService.getAvailability(
                checkIn,
                checkOut
            );

        for (const room of requestedRooms) {

            const roomType = availability.find(
                (item) => item.roomTypeId === room.roomTypeId
            );

            if (!roomType) {
                throw new Error("Room type is unavailable");
            }

            const requestedQuantity = requestedRooms.filter(
                (item) => item.roomTypeId === room.roomTypeId
            ).length;

            if (roomType.availableRooms < requestedQuantity) {
                throw new Error(
                    `Only ${roomType.availableRooms} ${roomType.roomTypeName} rooms available`
                );
            }
        }
    }

    async findAll() {
        return bookingRepository.findAll();
    }
    async findById(id: string) {
        const booking = await bookingRepository.findById(id);

        if (!booking) {
            throw new Error("Booking not found");
        }

        return booking;
    }
}

export const bookingService = new BookingService();
