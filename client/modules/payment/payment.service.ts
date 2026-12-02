
import { razorpay } from "@/lib/razorpay";
import { paymentRepository } from "./payment.repository";
import crypto from "crypto";
import { VerifyPaymentInput } from "./payment.validation";
import { sendBookingReceiptEmail } from "@/lib/receipt-email";

class PaymentService {

    private createReceipt(
        booking: NonNullable<Awaited<ReturnType<typeof paymentRepository.findBookingForReceipt>>>,
        payment: {
            id: string;
            gatewayPaymentId: string | null;
            paidAt: Date | null;
        }
    ) {
        const groupedRooms = new Map<string, { quantity: number; amount: number }>();

        for (const room of booking.bookingRooms) {
            const current = groupedRooms.get(room.roomTypeName) ?? {
                quantity: 0,
                amount: 0,
            };
            current.quantity += 1;
            current.amount += Number(room.totalPrice);
            groupedRooms.set(room.roomTypeName, current);
        }

        return {
            bookingNumber: booking.bookingNumber,
            guestName: booking.guestName,
            guestEmail: booking.guestEmail,
            checkIn: booking.checkIn.toISOString().slice(0, 10),
            checkOut: booking.checkOut.toISOString().slice(0, 10),
            rooms: Array.from(groupedRooms, ([name, details]) => ({
                name,
                ...details,
            })),
            subtotal: Number(booking.subtotal),
            discountAmount: Number(booking.discountAmount),
            taxAmount: Number(booking.taxAmount),
            totalAmount: Number(booking.totalAmount),
            paymentStatus: "PAID" as const,
            paymentMethod: "Razorpay",
            paidAmount: Number(booking.totalAmount),
            balanceDue: 0,
            paymentId: payment.gatewayPaymentId ?? payment.id,
            paidAt: payment.paidAt?.toISOString() ?? new Date().toISOString(),
        };
    }

    async createOrder(
        bookingId: string,
        idempotencyKey: string
    ) {
        // 1. Find booking
        const booking = await paymentRepository.findBooking(bookingId);

        if (!booking) {
            throw new Error("Booking not found");
        }

        // 2. Validate booking status
        if (booking.status !== "PENDING_PAYMENT") {
            throw new Error("Booking is not eligible for payment");
        }

        if (booking.paymentType !== "ONLINE") {
            throw new Error("This booking is not an online payment booking");
        }

        if (booking.paymentStatus === "PAID") {
            throw new Error("Booking is already paid");
        }

        // 3. Convert rupees into paise
        const amount = Math.round(Number(booking.totalAmount) * 100);

        if (!Number.isSafeInteger(amount) || amount <= 0) {
            throw new Error("Invalid booking amount");
        }

        // 4. Reserve payment request
        const reservation = await paymentRepository.reservePayment({
            bookingId,
            amount: Number(booking.totalAmount),
            idempotencyKey,
        });

        const payment = reservation.payment;

        // 5. Validate reused idempotency key
        if (
            payment.bookingId !== bookingId ||
            Number(payment.amount) !== Number(booking.totalAmount)
        ) {
            throw new Error("Idempotency key already used for another payment");
        }

        // 6. Return existing Razorpay order
        if (!reservation.created) {
            if (!payment.gatewayOrderId) {
                throw new Error(
                    "Payment order is being processed. Please retry shortly."
                );
            }

            return {
                paymentId: payment.id,
                orderId: payment.gatewayOrderId,
                amount,
                currency: "INR",
                keyId: process.env.RAZORPAY_KEY_ID,
            };
        }

        // 7. Create Razorpay order
        try {
            const order = await razorpay.orders.create({
                amount,
                currency: "INR",
                receipt: `US-${payment.id}`,
                notes: {
                    bookingId,
                    paymentId: payment.id,
                },
            });

            // 8. Save Razorpay order ID
            await paymentRepository.updateGatewayOrder(
                payment.id,
                order.id
            );

            return {
                paymentId: payment.id,
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                keyId: process.env.RAZORPAY_KEY_ID,
            };

        } catch (error) {
            console.error("Razorpay order creation failed:", error);
            throw new Error("Unable to create payment order");
        }
    }



    async verifyPayment(data: VerifyPaymentInput) {
        const payment = await paymentRepository.findPaymentByOrderId(
            data.razorpay_order_id
        );

        if (!payment) {
            throw new Error("Payment record not found");
        }

        if (payment.bookingId !== data.bookingId) {
            throw new Error("Booking does not match payment");
        }

        if (payment.status === "SUCCESS") {
            if (payment.gatewayPaymentId !== data.razorpay_payment_id) {
                throw new Error("Payment already completed with another payment ID");
            }

            const booking = await paymentRepository.findBookingForReceipt(
                payment.bookingId
            );

            if (!booking) {
                throw new Error("Booking not found");
            }

            const receipt = this.createReceipt(booking, payment);
            let receiptEmailSent = false;
            try {
                receiptEmailSent = await sendBookingReceiptEmail(receipt);
            } catch (error) {
                console.error("Payment receipt email retry failed:", error);
            }

            return {
                verified: true,
                message: "Payment already verified",
                receipt,
                receiptEmailSent,
            };
        }

        if (payment.status !== "INITIATED") {
            throw new Error("Payment is not eligible for verification");
        }

        const keySecret = process.env.RAZORPAY_KEY_SECRET;

        if (!keySecret) {
            throw new Error("Razorpay secret is missing");
        }

        const generatedSignature = crypto
            .createHmac("sha256", keySecret)
            .update(
                `${data.razorpay_order_id}|${data.razorpay_payment_id}`
            )
            .digest("hex");

        if (!/^[a-fA-F0-9]{64}$/.test(data.razorpay_signature)) {
            throw new Error("Invalid Razorpay payment signature");
        }

        const received = Buffer.from(data.razorpay_signature, "hex");
        const generated = Buffer.from(generatedSignature, "hex");

        if (
            received.length !== generated.length ||
            !crypto.timingSafeEqual(received, generated)
        ) {
            throw new Error("Invalid Razorpay payment signature");
        }

        const expectedAmount = Math.round(Number(payment.amount) * 100);

        const capturedPayment = await this.verifyCapturedPayment(
            data.razorpay_payment_id,
            expectedAmount
        );

        if (capturedPayment.paymentId !== data.razorpay_payment_id) {
            throw new Error("Razorpay payment ID mismatch");
        }

        const confirmation = await paymentRepository.confirmPayment({
            paymentId: payment.id,
            bookingId: data.bookingId,
            razorpayPaymentId: data.razorpay_payment_id,
        });

        if (!confirmation.booking) {
            throw new Error("Confirmed booking details could not be loaded");
        }

        const receipt = this.createReceipt(confirmation.booking, confirmation.payment);
        let receiptEmailSent = false;
        try {
            receiptEmailSent = await sendBookingReceiptEmail(receipt);
        } catch (error) {
            console.error("Payment receipt email failed:", error);
        }

        return {
            verified: true,
            message: confirmation.alreadyConfirmed
                ? "Payment already confirmed"
                : "Payment verified and booking confirmed successfully",
            paymentId: payment.id,
            gatewayPaymentId: data.razorpay_payment_id,
            bookingId: data.bookingId,
            bookingStatus: "CONFIRMED",
            paymentStatus: "PAID",
            receipt,
            receiptEmailSent,
        };
    }


    async verifyCapturedPayment(razorpayPaymentId: string, expectedAmount: number) {
        try {
            const payment = await razorpay.payments.fetch(razorpayPaymentId);

            if (payment.status !== "captured") {
                throw new Error("Payment has not been captured");
            }

            if (payment.amount !== expectedAmount) {
                throw new Error("Payment amount mismatch");
            }

            if (payment.currency !== "INR") {
                throw new Error("Payment currency mismatch");
            }

            return {
                verified: true,
                paymentId: payment.id,
                amount: payment.amount,
                currency: payment.currency,
                status: payment.status,
            };

        } catch (error) {
            console.error("Razorpay payment verification failed:", error);

            if (error instanceof Error) {
                throw error;
            }

            throw new Error("Unable to verify Razorpay payment");
        }
    }


}

export const paymentService = new PaymentService();
