
import { prisma } from "@/lib/prisma";

class PaymentRepository {

    async findBooking(bookingId: string) {
        return prisma.booking.findUnique({
            where: { id: bookingId },
        });
    }

    // Reserve payment request before calling Razorpay
    async reservePayment(data: {
        bookingId: string;
        amount: number;
        idempotencyKey: string;
    }) {
        const existing = await prisma.bookingPayment.findUnique({
            where: {
                idempotencyKey: data.idempotencyKey,
            },
        });

        if (existing) {
            return {
                payment: existing,
                created: false,
            };
        }

        try {
            const payment = await prisma.bookingPayment.create({
                data: {
                    bookingId: data.bookingId,
                    type: "ONLINE",
                    method: "RAZORPAY",
                    status: "INITIATED",
                    amount: data.amount,
                    currency: "INR",
                    provider: "RAZORPAY",
                    idempotencyKey: data.idempotencyKey,
                },
            });

            return {
                payment,
                created: true,
            };

        } catch (error) {
            // Another simultaneous request may have reserved this key.
            const payment = await prisma.bookingPayment.findUnique({
                where: {
                    idempotencyKey: data.idempotencyKey,
                },
            });

            if (payment) {
                return {
                    payment,
                    created: false,
                };
            }

            throw error;
        }
    }

    // Save Razorpay order ID after successful order creation
    async updateGatewayOrder(
        paymentId: string,
        gatewayOrderId: string
    ) {
        return prisma.bookingPayment.update({
            where: {
                id: paymentId,
            },
            data: {
                gatewayOrderId,
            },
        });
    }


    async findPaymentByOrderId(gatewayOrderId: string) {
        return prisma.bookingPayment.findUnique({
            where: {
                gatewayOrderId,
            },
        });
    }

    async findBookingForReceipt(bookingId: string) {
        return prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                bookingRooms: true,
            },
        });
    }


    async confirmPayment(data: {
        paymentId: string;
        bookingId: string;
        razorpayPaymentId: string;
    }) {
        return prisma.$transaction(async (tx) => {
            const payment = await tx.bookingPayment.findUnique({
                where: { id: data.paymentId },
            });

            if (!payment || payment.bookingId !== data.bookingId) {
                throw new Error("Payment record not found");
            }

            // Make repeated verification requests safe.
            if (payment.status === "SUCCESS") {
                if (payment.gatewayPaymentId !== data.razorpayPaymentId) {
                    throw new Error("Payment already completed with another payment ID");
                }

                const booking = await tx.booking.findUnique({
                    where: { id: data.bookingId },
                    include: {
                        bookingRooms: true,
                    },
                });

                if (!booking) {
                    throw new Error("Booking not found");
                }

                return {
                    payment,
                    booking,
                    alreadyConfirmed: true,
                };
            }

            if (payment.status !== "INITIATED") {
                throw new Error("Payment is not eligible for confirmation");
            }

            const booking = await tx.booking.findUnique({
                where: { id: data.bookingId },
            });

            if (!booking) {
                throw new Error("Booking not found");
            }

            if (
                booking.status !== "PENDING_PAYMENT" ||
                Number(booking.totalAmount) !== Number(payment.amount)
            ) {
                throw new Error("Booking is not eligible for payment confirmation");
            }

            const updatedPayment = await tx.bookingPayment.update({
                where: { id: payment.id },
                data: {
                    status: "SUCCESS",
                    method: "RAZORPAY",
                    gatewayPaymentId: data.razorpayPaymentId,
                    paidAt: new Date(),
                },
            });

            const confirmedBooking = await tx.booking.update({
                where: { id: booking.id },
                data: {
                    status: "CONFIRMED",
                    paymentStatus: "PAID",
                },
                include: {
                    bookingRooms: true,
                },
            });

            return {
                payment: updatedPayment,
                booking: confirmedBooking,
                alreadyConfirmed: false,
            };
        });
    }



}

export const paymentRepository = new PaymentRepository();
