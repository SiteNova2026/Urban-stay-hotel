"use client";

import { useEffect, useState } from "react";
import Header from "@/components/layout/header";
import BookingRoomDetails, { money } from "@/components/room/booking/BookingRoomDetails";
import { BookingStepIndicator } from "@/components/room/booking/BookingSteps";
import type { Booking } from "@/components/room/booking/types";
import "../styles/rooms.scss";
import { BookingConfirmation, BookingDetailsView } from "@/components/room/booking/BookingConfirmation";
import BookingDatesStep from "@/components/room/booking/BookingDatesStep";
import BookingContactStep from "@/components/room/booking/BookingContactStep";
import BookingReviewStep from "@/components/room/booking/BookingReviewStep";
import BookingPaymentStep from "@/components/room/booking/BookingPaymentStep";

const getDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
};

const ROOM = {
    name: "Single Room",
    price: 2000,
    guests: 1,
    size: 120,
    available: 5,
    bed: "1 Single bed",
    description: "Cozy and comfortable room perfect for solo travelers.",
    amenities: ["WiFi", "AC", "TV", "Hot water", "Daily housekeeping", "Free toiletries"],
};

export default function RoomsPage() {
    // Booking dates
    const [today, setToday] = useState("");
    const [checkIn, setCheckIn] = useState("");
    const [checkOut, setCheckOut] = useState("");

    useEffect(() => {
        setToday(getDate(0));
        setCheckIn(getDate(1));
        setCheckOut(getDate(3));
    }, []);

    // Guests
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [rooms, setRooms] = useState(1);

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
    const [payment, setPayment] = useState("card");
    const [cardNumber, setCardNumber] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvv, setCvv] = useState("");
    const [upi, setUpi] = useState("");

    // Coupon
    const [couponInput, setCouponInput] = useState("");
    const [discount, setDiscount] = useState(0);
    const [couponMessage, setCouponMessage] = useState("");

    // Form
    const [formError, setFormError] = useState("");
    const [booking, setBooking] = useState<Booking | null>(null);

    const [bookings, setBookings] = useState<Booking[]>([]);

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
    const rate = ROOM.price;
    const subtotal = rate * nights * rooms;
    const discountAmount = Math.round(subtotal * discount);
    const taxableAmount = subtotal - discountAmount;
    const gstRate = rate > 7500 ? 0.18 : 0.05;
    const gst = Math.round(taxableAmount * gstRate);
    const total = taxableAmount + gst;

    // Guest capacity
    const capacity = ROOM.guests * rooms;
    const exceedsCapacity = adults + children > capacity;

    // Availability
    const availableRooms = ROOM.available;
    const exceedsAvailability = rooms > availableRooms;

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

    // Payment validation
    const validatePayment = () => {
        if (payment === "card") {
            const card = cardNumber.replace(/\s/g, "");

            if (!/^\d{15,16}$/.test(card)) {
                setFormError("Please enter a valid card number.");
                return false;
            }

            if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
                setFormError("Enter expiry in MM/YY format.");
                return false;
            }

            if (!/^\d{3,4}$/.test(cvv)) {
                setFormError("Please enter a valid CVV.");
                return false;
            }
        }

        if (
            payment === "upi" &&
            !/^[\w.-]{2,}@[a-z]{2,}$/i.test(upi.trim())
        ) {
            setFormError("Please enter a valid UPI ID.");
            return false;
        }

        return true;
    };

    // Confirm booking
    const confirmBooking = () => {
        if (!validatePayment()) return;

        const newBooking: Booking = {
            id:
                "US" +
                new Date().toISOString().slice(2, 10).replace(/-/g, "") +
                Math.floor(1000 + Math.random() * 9000),
            name: fullName,
            email,
            phone,
            checkIn,
            checkOut,
            adults,
            children,
            rooms,
            total,
            payment,
            gstin: needGST ? gstin : "",
            businessName: needGST ? businessName : "",
        };

        setBooking(newBooking);

        // Save booking in browser storage
        try {
            const existing = JSON.parse(
                localStorage.getItem("us_bookings") || "[]"
            );

            const updated = [...existing, newBooking];

            localStorage.setItem("us_bookings", JSON.stringify(updated));
            setBookings(updated);
        } catch {
            setFormError("Unable to save booking in browser storage.");
            return;
        }

        setFormError("");
        setStep(5);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Navigation
    const nextStep = () => {
        if (step === 1) {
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
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const previousStep = () => {
        setFormError("");
        setStep((value) => Math.max(1, value - 1));
    };

    return (
        <>
            <Header />

            <main className="booking-page">
                <div className="booking-container">

                    <div className="booking-heading">
                        <a href="/rooms" className="back-link">
                            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
                                <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            Back to rooms
                        </a>
                        <h1>
                            {step === 5 ? "Booking Confirmed!" : "Book Your Stay"}
                        </h1>
                    </div>

                    {step !== 5 && (
                        <>
                            <BookingRoomDetails room={ROOM} selectedRooms={rooms} />
                            <BookingStepIndicator step={step} />
                        </>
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
                            room={ROOM}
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
                            room={ROOM}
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
                            onCouponInputChange={setCouponInput}
                            onApplyCoupon={applyCoupon}
                        />
                    )}

                    {/* STEP 4: PAYMENT */}

                    {step === 4 && (
                        <BookingPaymentStep
                            payment={payment}
                            cardNumber={cardNumber}
                            expiry={expiry}
                            cvv={cvv}
                            upi={upi}
                            total={total}
                            onPaymentChange={(value) => {
                                setPayment(value);
                                setFormError("");
                            }}
                            onCardNumberChange={setCardNumber}
                            onExpiryChange={setExpiry}
                            onCvvChange={setCvv}
                            onUpiChange={setUpi}
                            money={money}
                        />
                    )}

                    {/* STEP 5: CONFIRMATION */}

                    {step === 5 && booking && (
                        <BookingConfirmation booking={booking} room={ROOM} onView={() => setStep(6)} />
                    )}

                    {/* STEP 6: BOOKING DETAILS */}

                    {step === 6 && booking && (
                        <BookingDetailsView booking={booking} room={ROOM} onBack={() => setStep(5)} />
                    )}

                    {/* VALIDATION MESSAGE */}

                    {formError && step !== 5 && step !== 6 && (
                        <div className="warn" role="alert">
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
                                        (exceedsCapacity || exceedsAvailability)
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
                                >
                                    {payment === "hotel"
                                        ? "Confirm Booking"
                                        : `Confirm Booking · ${money(total)}`}
                                </button>
                            )}
                        </div>
                    )}

                    {step === 5 && (
                        <button
                            type="button"
                            className="previous-btn confirmation-back"
                            onClick={() => {
                                setStep(1);
                                setBooking(null);
                                setFullName("");
                                setEmail("");
                                setPhone("");
                                setSpecialRequest("");
                                setNeedGST(false);
                                setGstin("");
                                setBusinessName("");
                                setBillingAddress("");
                                setDiscount(0);
                                setCouponInput("");
                                setCouponMessage("");
                                setFormError("");
                            }}
                        >
                            Back to Booking
                        </button>
                    )}

                </div>
            </main>
        </>
    );
}
