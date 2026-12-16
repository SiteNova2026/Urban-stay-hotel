"use client";

import { Suspense, useEffect, useState } from "react";
import Header from "@/components/layout/header";
import BookingRoomDetails, { money } from "@/components/room/booking/BookingRoomDetails";
import { BookingStepIndicator } from "@/components/room/booking/BookingSteps";
import type { Booking } from "@/components/room/booking/types";
import "../styles/rooms.scss";
import {
    BookingConfirmation,
    downloadPaymentReceipt,
} from "@/components/room/booking/BookingConfirmation";
import BookingDatesStep from "@/components/room/booking/BookingDatesStep";
import BookingContactStep from "@/components/room/booking/BookingContactStep";
import BookingReviewStep from "@/components/room/booking/BookingReviewStep";
import BookingPaymentStep from "@/components/room/booking/BookingPaymentStep";
import { useRouter, useSearchParams } from "next/navigation";
import { getRoomById, createBooking, searchBooking } from "@/utils/api/bookingapi";
import type { PaymentReceipt, Room } from "@/components/room/booking/types";
import type { CreateBookingInput } from "../../modules/booking/booking.types";
import { loadRazorpayScript } from "@/lib/razorpay-checkout";

type PendingOnlineBooking = {
    id: string;
    idempotencyKey: string;
    booking: Booking;
};

type OrderResponse = {
    success: boolean;
    message?: string;
    data?: {
        orderId: string;
        amount: number;
        currency: string;
        keyId: string;
    };
};

type VerifyResponse = {
    success: boolean;
    message?: string;
    data?: {
        receipt: PaymentReceipt;
        receiptEmailSent?: boolean;
    };
};


const getDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
};


function RoomsPageContent() {
    // Booking dates
    const router = useRouter();
    const searchParams = useSearchParams();
    const roomTypeId = searchParams.get("roomTypeId");
    const [today, setToday] = useState("");
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");
    const [room, setRoom] = useState<Room | null>(null);
    const [roomError, setRoomError] = useState("");
    const [availableRoomCount, setAvailableRoomCount] = useState<number | null>(null);
    const [availabilityLoading, setAvailabilityLoading] = useState(false);
    const [availabilityError, setAvailabilityError] = useState("");
    const [childAges, setChildAges] = useState<number[]>([]);
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [rooms, setRooms] = useState(1);

    useEffect(() => {
        setToday(getDate(0));

        const urlCheckIn = searchParams.get("checkIn");
        const urlCheckOut = searchParams.get("checkOut");
        const urlRooms = Number(searchParams.get("rooms") || 1);
        const urlAdults = Number(searchParams.get("adults") || 1);

        const urlAges = (searchParams.get("ages") || "")
            .split(",")
            .filter(Boolean)
            .map(Number)
            .filter((age) => Number.isInteger(age) && age >= 0 && age <= 17);

        setCheckIn(urlCheckIn || getDate(1));
        setCheckOut(urlCheckOut || getDate(3));
        setRooms(urlRooms);
        setAdults(urlAdults);
        setChildren(urlAges.length);
        setChildAges(urlAges);
    }, [searchParams]);

    useEffect(() => {
        if (!roomTypeId) {
            setRoomError("Room type was not selected.");
            return;
        }

        let active = true;

        const fetchRoom = async () => {
            setRoomError("");
            try {
                const apiRoom = await getRoomById(roomTypeId);
                if (!active) return;

                if (!apiRoom) {
                    setRoomError("This room type could not be found.");
                    setRoom(null);
                    return;
                }

                setRoom({
                    name: apiRoom.name,
                    price: Number(apiRoom.priceForOne),
                    priceForTwo: apiRoom.priceForTwo === null
                        ? null
                        : Number(apiRoom.priceForTwo),
                    priceForThree: apiRoom.priceForThree === null
                        ? null
                        : Number(apiRoom.priceForThree),
                    extraPersonCharge: Number(apiRoom.extraPersonCharge),
                    guests: apiRoom.maxOccupancy,
                    size: 120,
                    available: apiRoom.totalRooms,
                    bed: apiRoom.name.toLowerCase().includes("double")
                        ? "1 Double bed"
                        : "1 King bed",
                    description: apiRoom.description ?? "Comfortable and well-equipped accommodation.",
                    amenities: ["WiFi", "AC", "TV", "Hot water", "Daily housekeeping", "Free toiletries"],
                });
            } catch (error) {
                if (active) {
                    setRoom(null);
                    setRoomError(
                        error instanceof Error ? error.message : "Could not load this room."
                    );
                }
            }
        };

        fetchRoom();
        return () => {
            active = false;
        };
    }, [roomTypeId]);

    useEffect(() => {
        if (!roomTypeId || !checkIn || !checkOut || checkOut <= checkIn) {
            setAvailableRoomCount(null);
            setAvailabilityError("");
            setAvailabilityLoading(false);
            return;
        }

        let active = true;
        setAvailableRoomCount(null);
        setAvailabilityError("");
        setAvailabilityLoading(true);

        searchBooking({
            checkIn,
            checkOut,
            rooms,
            adults,
            childAges,
        })
            .then((availability) => {
                if (!active) return;
                const selectedAvailability = availability.find(
                    (item) => item.roomTypeId === roomTypeId
                );
                if (!selectedAvailability) {
                    throw new Error("Availability for this room could not be found.");
                }
                setAvailableRoomCount(selectedAvailability.availableRooms);
            })
            .catch((error: unknown) => {
                if (active) {
                    setAvailabilityError(
                        error instanceof Error
                            ? error.message
                            : "Could not check room availability."
                    );
                }
            })
            .finally(() => {
                if (active) setAvailabilityLoading(false);
            });

        return () => {
            active = false;
        };
    }, [adults, checkIn, checkOut, childAges, roomTypeId, rooms]);

    // Booking steps
    const [step, setStep] = useState(1);

    // Guest details
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [specialRequest, setSpecialRequest] = useState("");

    // GST details
    const [needGST, setNeedGST] = useState(false);
    const [gstin, setGstin] = useState("");
    const [businessName, setBusinessName] = useState("");
    const [billingAddress, setBillingAddress] = useState("");

    // Payment
    const [payment, setPayment] = useState("hotel");

    // Coupon
    const [couponInput, setCouponInput] = useState("");
    const [discount, setDiscount] = useState(0);
    const [couponMessage, setCouponMessage] = useState("");

    // Form
    const [formError, setFormError] = useState("");
    const [booking, setBooking] = useState<Booking | null>(null);
    const [pendingOnlineBooking, setPendingOnlineBooking] = useState<PendingOnlineBooking | null>(null);
    const [paymentReceipt, setPaymentReceipt] = useState<PaymentReceipt | null>(null);
    const [receiptEmailSent, setReceiptEmailSent] = useState<boolean | null>(null);

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isBooking, setIsBooking] = useState(false);

    useEffect(() => {
        if (!booking) return;

        const timeout = window.setTimeout(() => {
            const params = new URLSearchParams({
                checkIn,
                checkOut,
                rooms: String(rooms),
                adults: String(adults),
                ages: childAges.join(","),
            });
            params.set("loader", "1");
            router.replace(`/rooms?${params.toString()}`);
        }, 5 * 60 * 1000);

        return () => window.clearTimeout(timeout);
    }, [adults, booking, checkIn, checkOut, childAges, rooms, router]);

    if (room === null) {
        return (
            <>
                <Header />
                <main className="booking-page">
                    <div className="booking-container">
                        <div className="booking-heading">
                            <a href="/rooms?loader=1" className="back-link">Back to rooms</a>
                            <h1>Book Your Stay</h1>
                        </div>
                        <div className={roomError ? "warn" : "room-loading"} role={roomError ? "alert" : "status"}>
                            {!roomError && <span className="room-loading-spinner" aria-hidden="true" />}
                            {roomError || "Loading room details..."}
                        </div>
                    </div>
                </main>
            </>
        );
    }

    const selectedRoom = room;

    const distributeGuests = () => {
        const allocations = Array.from({ length: rooms }, () => ({
            roomTypeId: roomTypeId!,
            adults: 0,
            childAges: [] as number[],
        }));

        // Distribute adults evenly
        for (let i = 0; i < adults; i++) {
            allocations[i % rooms].adults++;
        }

        // Distribute children
        for (const age of childAges) {
            const targetRoom = allocations.find(
                (item) =>
                    item.adults + item.childAges.length < selectedRoom.guests
            );

            if (!targetRoom) {
                throw new Error("Guest count exceeds room capacity.");
            }

            targetRoom.childAges.push(age);
        }

        return allocations;
    };

    // Calculate nights
    const nights = checkIn && checkOut
        ? Math.max(
            1,
            Math.round(
                (new Date(checkOut + "T00:00:00").getTime() -
                    new Date(checkIn + "T00:00:00").getTime()) /
                86400000
            )
        )
        : 1;
    // Pricing
    const pricingAllocations =
        rooms > 0 && adults + childAges.length <= selectedRoom.guests * rooms
            ? distributeGuests()
            : [];
    const subtotal = pricingAllocations.reduce((amount, allocation) => {
        const roomRate = allocation.adults === 1
            ? selectedRoom.price
            : allocation.adults === 2
                ? selectedRoom.priceForTwo ?? 0
                : allocation.adults === 3
                    ? selectedRoom.priceForThree ?? 0
                    : 0;
        const extraBedCharge =
            allocation.childAges.filter((age) => age > 8).length *
            selectedRoom.extraPersonCharge;
        return amount + (roomRate + extraBedCharge) * nights;
    }, 0);
    const rate = rooms > 0 && nights > 0
        ? subtotal / (rooms * nights)
        : selectedRoom.price;
    const discountAmount = Math.round(subtotal * discount);
    const taxableAmount = subtotal - discountAmount;
    const gstRate = 0.18;
    const gst = Math.round(taxableAmount * gstRate);
    const total = taxableAmount + gst;

    // Guest capacity
    const capacity = selectedRoom.guests * rooms;
    const exceedsCapacity =
        adults < 1 ||
        rooms < 1 ||
        adults + childAges.length > capacity;

    // Availability
    const availableRooms = availableRoomCount ?? selectedRoom.available;
    const exceedsAvailability =
        availableRoomCount === null || rooms > availableRooms;

    const dateChange = (value: string, type: "in" | "out") => {
        if (!value) return;

        if (type === "in") {
            setCheckIn(value);

            if (value >= checkOut) {
                const next = new Date(value + "T00:00:00");
                next.setDate(next.getDate() + 1);
                setCheckOut(
                    [
                        next.getFullYear(),
                        String(next.getMonth() + 1).padStart(2, "0"),
                        String(next.getDate()).padStart(2, "0"),
                    ].join("-")
                );
            }

        } else {
            if (value > checkIn) setCheckOut(value);
        }

    };

    const validateGuestDetails = () => {
        if (fullName.trim().length < 2) {
            setFormError("Please enter your full name.");
            return false;
        }

        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            setFormError("Please enter a valid email address.");
            return false;
        }

        if (!/^(\+91|0)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ""))) {
            setFormError("Please enter a valid 10-digit Indian mobile number.");
            return false;
        }

        if (needGST) {
            const gstPattern =
                /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

            if (!gstPattern.test(gstin.trim().toUpperCase())) {
                setFormError("Please enter a valid 15-character GSTIN.");
                return false;
            }

            if (businessName.trim().length < 2) {
                setFormError("Please enter the registered business name.");
                return false;
            }

            if (billingAddress.trim().length < 5) {
                setFormError("Please enter your billing address.");
                return false;
            }
        }

        setFormError("");
        return true;
    };

    // Apply coupon
    const applyCoupon = () => {
        if (couponInput.trim().toUpperCase() === "URBAN10") {
            setDiscount(0.1);
            setCouponMessage("URBAN10 applied successfully! 10% discount.");
        } else {
            setDiscount(0);
            setCouponMessage("Invalid coupon code.");
        }
    };

    // Confirm booking
    const confirmBooking = async () => {
        setFormError("");
        if (isBooking) return;
        if (!validateGuestDetails()) return;
        setIsBooking(true);

        const paymentType: "ONLINE" | "OFFLINE" =
            payment === "hotel" ? "OFFLINE" : "ONLINE";

        const bookingData: CreateBookingInput = {
            guest: {
                fullName: fullName.trim(),
                email: email.trim(),
                phone: phone.trim(),
            },

            checkIn,
            checkOut,

            rooms: distributeGuests(),

            paymentType,

            specialRequests: specialRequest.trim() || undefined,

            requiresGstInvoice: needGST,
            gstin: needGST ? gstin.trim().toUpperCase() : undefined,
            businessName: needGST ? businessName.trim() : undefined,
            billingAddress: needGST ? billingAddress.trim() : undefined,

            couponCode: discount > 0 ? "URBAN10" : undefined,
        };

        try {
            let reservation = pendingOnlineBooking;

            if (!reservation) {
                const result = await createBooking(bookingData);
                if (!result) {
                    throw new Error("Booking was not created.");
                }

                const newBooking: Booking = {
                    id: result.bookingNumber,
                    bookingId: result.id,
                    status: result.status,
                    paymentStatus: result.paymentStatus,
                    name: fullName,
                    email,
                    phone,
                    checkIn,
                    checkOut,
                    adults,
                    children,
                    rooms,
                    total: Number(result.totalAmount),
                    payment,
                    gstin: needGST ? gstin : "",
                    businessName: needGST ? businessName : "",
                };

                if (paymentType === "OFFLINE") {
                    const offlineReceipt: PaymentReceipt = {
                        bookingNumber: result.bookingNumber,
                        guestName: fullName.trim(),
                        guestEmail: email.trim(),
                        checkIn,
                        checkOut,
                        rooms: [{
                            name: selectedRoom.name,
                            quantity: rooms,
                            amount: subtotal,
                        }],
                        subtotal,
                        discountAmount,
                        taxAmount: gst,
                        totalAmount: Number(result.totalAmount),
                        paymentStatus: "UNPAID",
                        paymentMethod: "Pay at Hotel",
                        paidAmount: 0,
                        balanceDue: Number(result.totalAmount),
                    };
                    setBooking(newBooking);
                    setPaymentReceipt(offlineReceipt);
                    setReceiptEmailSent(result.receiptEmailSent ?? false);
                    setStep(5);
                    void downloadPaymentReceipt(offlineReceipt).catch((error: unknown) => {
                        console.error("Booking receipt download failed:", error);
                    });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    return;
                }

                reservation = {
                    id: result.id,
                    idempotencyKey: `urban-stay-${result.id}`,
                    booking: newBooking,
                };
                setPendingOnlineBooking(reservation);
            }

            const activeReservation = reservation;
            if (!activeReservation) {
                throw new Error("Booking reservation could not be loaded.");
            }

            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded || !window.Razorpay) {
                throw new Error("Unable to load Razorpay Checkout. Please retry.");
            }

            const orderResponse = await fetch("/api/payment/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bookingId: activeReservation.id,
                    idempotencyKey: activeReservation.idempotencyKey,
                }),
            });
            const orderResult: OrderResponse = await orderResponse.json();
            if (!orderResponse.ok || !orderResult.success || !orderResult.data) {
                throw new Error(orderResult.message || "Unable to start payment.");
            }

            const options = {
                key: orderResult.data.keyId,
                amount: orderResult.data.amount,
                currency: orderResult.data.currency,
                name: "Urban Stay",
                description: `Hotel booking ${activeReservation.booking.id}`,
                order_id: orderResult.data.orderId,
                handler: async (paymentResponse: {
                    razorpay_payment_id: string;
                    razorpay_order_id: string;
                    razorpay_signature: string;
                }) => {
                    setIsBooking(true);
                    try {
                        const verifyResponse = await fetch("/api/payment/verify", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                bookingId: activeReservation.id,
                                ...paymentResponse,
                            }),
                        });
                        const verifyResult: VerifyResponse = await verifyResponse.json();
                        if (!verifyResponse.ok || !verifyResult.success || !verifyResult.data?.receipt) {
                            throw new Error(verifyResult.message || "Payment verification failed.");
                        }

                        const receipt = verifyResult.data.receipt;
                        setBooking({
                            ...activeReservation.booking,
                            id: receipt.bookingNumber,
                            status: "CONFIRMED",
                            paymentStatus: "PAID",
                            total: receipt.totalAmount,
                        });
                        setPaymentReceipt(receipt);
                        setReceiptEmailSent(verifyResult.data.receiptEmailSent ?? false);
                        setPendingOnlineBooking(null);
                        setStep(5);
                        void downloadPaymentReceipt(receipt).catch((error: unknown) => {
                            console.error("Payment receipt download failed:", error);
                        });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    } catch (error) {
                        setFormError(
                            error instanceof Error
                                ? error.message
                                : "Payment verification failed."
                        );
                    } finally {
                        setIsBooking(false);
                    }
                },
                modal: {
                    ondismiss: () => {
                        setFormError("Payment was not completed. Your room is temporarily reserved; you can retry.");
                    },
                },
                theme: { color: "#2563eb" },
            };

            new window.Razorpay(options).open();
            setFormError("");
        } catch (error) {
            setFormError(
                error instanceof Error
                    ? error.message
                    : "Unable to create booking. Please try again."
            );
        } finally {
            setIsBooking(false);
        }
    };

    // Navigation
    const nextStep = () => {
        if (step === 1) {
            if (roomError) {
                setFormError(roomError);
                return;
            }

            if (exceedsCapacity) {
                setFormError(
                    "This room fits a maximum of 1 guest per room. Add a room or remove guests."
                );
                return;
            }

            if (exceedsAvailability) {
                setFormError("Not enough rooms available for these dates.");
                return;
            }
        }

        if (step === 2 && !validateGuestDetails()) return;

        if (step === 3) {
            setStep(4);
            setFormError("");
            return;
        }

        setFormError("");
        setStep((value) => value + 1);
    };

    const previousStep = () => {
        setFormError("");
        if (step === 4) setPendingOnlineBooking(null);
        setStep((value) => Math.max(1, value - 1));
    };

    return (
        <>
            <Header />

            <main className="booking-page">
                <div className={`booking-container${step >= 2 && step <= 4 ? " booking-focused-container" : ""}`}>

                    <div className="booking-heading">
                        <a href="/rooms?loader=1" className="back-link">
                            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
                                <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Back to rooms
                        </a>
                        <h1>
                            {step === 5
                                ? booking?.paymentStatus === "PAID"
                                    ? "Booking Confirmed!"
                                    : "Booking Request Received"
                                : "Book Your Stay"}
                        </h1>
                    </div>

                    {step !== 5 && (
                        <>
                            <BookingRoomDetails
                                room={selectedRoom}
                                availableRooms={availableRoomCount}
                                availabilityError={Boolean(availabilityError)}
                                
                            />
                            <BookingStepIndicator step={step} />
                        </>
                    )}

                    {roomError && step !== 5 && step !== 6 && (
                        <div className="warn" role="alert">
                            {roomError}
                        </div>
                    )}
                    {availabilityError && step !== 5 && step !== 6 && (
                        <div className="warn" role="alert">
                            {availabilityError}
                        </div>
                    )}

                    {/* STEP 1: DATES AND GUESTS */}

                    {step === 1 && (
                        <BookingDatesStep
                            today={today}
                            checkIn={checkIn}
                            checkOut={checkOut}
                            nights={nights}
                            adults={adults}
                            children={children}
                            rooms={rooms}
                            room={selectedRoom}
                            availableRooms={availableRooms}
                            capacity={capacity}
                            exceedsCapacity={exceedsCapacity}
                            exceedsAvailability={exceedsAvailability}
                            rate={rate}
                            subtotal={subtotal}
                            discount={discount}
                            discountAmount={discountAmount}
                            gstRate={gstRate}
                            gst={gst}
                            total={total}
                            onDateChange={dateChange}
                            onAdultsChange={setAdults}
                            onChildrenChange={setChildren}
                            onRoomsChange={setRooms}
                        />
                    )}

                    {/* STEP 2: CONTACT DETAILS */}

                    {step === 2 && (
                        <BookingContactStep
                            fullName={fullName}
                            email={email}
                            phone={phone}
                            specialRequest={specialRequest}
                            needGST={needGST}
                            gstin={gstin}
                            businessName={businessName}
                            billingAddress={billingAddress}
                            onFullNameChange={setFullName}
                            onEmailChange={setEmail}
                            onPhoneChange={setPhone}
                            onSpecialRequestChange={setSpecialRequest}
                            onNeedGSTChange={setNeedGST}
                            onGstinChange={setGstin}
                            onBusinessNameChange={setBusinessName}
                            onBillingAddressChange={setBillingAddress}
                        />
                    )}

                    {/* STEP 3: BOOKING REVIEW */}

                    {step === 3 && (
                        <BookingReviewStep
                            room={selectedRoom}
                            nights={nights}
                            adults={adults}
                            children={children}
                            rooms={rooms}
                            checkIn={checkIn}
                            checkOut={checkOut}
                            fullName={fullName}
                            email={email}
                            phone={phone}
                            needGST={needGST}
                            gstin={gstin}
                            businessName={businessName}
                            rate={rate}
                            subtotal={subtotal}
                            discount={discount}
                            discountAmount={discountAmount}
                            gstRate={gstRate}
                            gst={gst}
                            total={total}
                            couponInput={couponInput}
                            couponMessage={couponMessage}
                            onCouponInputChange={(value) => {
                                setCouponInput(value);
                                setDiscount(0);
                                setCouponMessage("");
                            }}
                            onApplyCoupon={applyCoupon}
                        />
                    )}

                    {/* STEP 4: PAYMENT */}

                    {step === 4 && (
                        <BookingPaymentStep
                            payment={payment}
                            onPaymentChange={(value) => {
                                setPayment(value);
                                setPendingOnlineBooking(null);
                                setFormError("");
                            }}
                        />
                    )}

                    {/* STEP 5: CONFIRMATION */}

                    {step === 5 && booking && (
                        <BookingConfirmation
                            booking={booking}
                            room={selectedRoom}
                            receipt={paymentReceipt}
                            receiptEmailSent={receiptEmailSent}
                            onView={() => router.push(`/my-booking/${booking.bookingId}`)}
                        />
                    )}

                    {/* VALIDATION MESSAGE */}

                    {formError && step !== 5 && step !== 6 && (
                        <div className={`warn${step === 2 ? " booking-form-error" : ""}`} role="alert">
                            {formError}
                        </div>
                    )}

                    {/* NAVIGATION */}

                    {step < 5 && (
                        <div className="booking-actions">
                            {step > 1 && (
                                <button
                                    type="button"
                                    className="previous-btn"
                                    onClick={previousStep}
                                >
                                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
                                        <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    Back
                                </button>
                            )}

                            {step < 4 && (
                                <button
                                    type="button"
                                    className="continue-btn"
                                    onClick={nextStep}
                                    disabled={
                                        step === 1 &&
                                        Boolean(
                                            roomError ||
                                            availabilityError ||
                                            availabilityLoading ||
                                            exceedsCapacity ||
                                            exceedsAvailability
                                        )
                                    }
                                >
                                    Continue
                                </button>
                            )}

                            {step === 4 && (
                                <button
                                    type="button"
                                    className="continue-btn"
                                    onClick={confirmBooking}
                                    disabled={isBooking}
                                >
                                    {isBooking
                                        ? "Processing..."
                                        : payment === "hotel"
                                            ? "Confirm Booking"
                                            : "Continue to Secure Payment"}
                                </button>
                            )}
                        </div>
                    )}

                </div>
            </main>
        </>
    );
}

export default function RoomsPage() {
    return (
        <Suspense fallback={null}>
            <RoomsPageContent />
        </Suspense>
    );
}
