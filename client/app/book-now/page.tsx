
"use client";

import { useEffect, useState } from "react";
import Header from "@/components/layout/header";
import "../styles/rooms.scss";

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

const money = (amount: number) =>
    "₹" + Math.round(amount).toLocaleString("en-IN");

const formatDate = (date: string) =>
    new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

const getDate = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
};

type Booking = {
    id: string;
    name: string;
    email: string;
    phone: string;
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
    rooms: number;
    total: number;
    payment: string;
    gstin: string;
    businessName: string;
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

    // Step indicator
    const stepNames = ["Dates", "Guests", "Review", "Payment"];

    const renderSteps = () => (
        <div className="booking-steps">
            {stepNames.map((item, index) => {
                const number = index + 1;

                return (
                    <div
                        key={item}
                        className={`step ${step === number
                            ? "active"
                            : step > number
                                ? "completed"
                                : ""
                            }`}
                    >
                        <span>{step > number ? "✓" : number}</span>
                        <small>{item}</small>
                    </div>
                );
            })}
        </div>
    );

    // Price summary
    const renderSummary = () => (
        <div className="price-summary">
            <h3>Price Summary</h3>

            <div>
                <span>
                    {money(rate)} × {nights} Nights
                    {rooms > 1 ? ` × ${rooms} Rooms` : ""}
                </span>
                <span>{money(subtotal)}</span>
            </div>

            {discount > 0 && (
                <div>
                    <span>Coupon ({discount * 100}% off)</span>
                    <span>-{money(discountAmount)}</span>
                </div>
            )}

            <div>
                <span>GST ({gstRate * 100}%)</span>
                <span>{money(gst)}</span>
            </div>

            <div className="total-row">
                <strong>Total Amount</strong>
                <strong>{money(total)}</strong>
            </div>
        </div>
    );

    // Common room details
    const renderRoomDetails = () => (
        <>
            <section className="room-overview">
                <div className="room-image"></div>

                <div className="room-info">
                    <h2>{ROOM.name}</h2>
                    <p>{ROOM.description}</p>

                    <h3>
                        {money(ROOM.price)}
                        <small> / night + taxes</small>
                    </h3>

                    <span className="available">
                        {availableRooms - rooms + 1} Rooms Available for your dates
                    </span>
                </div>
            </section>

            <section className="room-details">
                <div>
                    <small>Bed</small>
                    <strong>{ROOM.bed}</strong>
                </div>
                <div>
                    <small>Room size</small>
                    <strong>{ROOM.size} sq.ft</strong>
                </div>
                <div>
                    <small>Max guests</small>
                    <strong>{ROOM.guests} per room</strong>
                </div>
                <div>
                    <small>Extra guest</small>
                    <strong>+₹500 / +₹750</strong>
                </div>
            </section>

            <section className="booking-section">
                <h3>Amenities</h3>
                <div className="amenities">
                    {ROOM.amenities.map((item) => (
                        <span key={item}>{item}</span>
                    ))}
                </div>
            </section>

            <section className="booking-section">
                <h3>Policies</h3>
                <div className="policies">
                    <span>◷ Check-in: 12:00 PM</span>
                    <span>◷ Check-out: 11:00 AM</span>
                    <span>✓ Free cancellation up to 24 hrs</span>
                    <span>▣ Valid photo ID required</span>
                    <span>👶 Children under 12 stay free</span>
                    <span>No hidden charges</span>
                </div>
            </section>
        </>
    );

    return (
        <>
            <Header />

            <main className="booking-page">
                <div className="booking-container">

                    <div className="booking-heading">
                        <a href="/rooms" className="back-link">
                            ← Back to rooms
                        </a>
                        <h1>
                            {step === 5 ? "Booking Confirmed!" : "Book Your Stay"}
                        </h1>
                    </div>

                    {step !== 5 && (
                        <>
                            {renderRoomDetails()}
                            {renderSteps()}
                        </>
                    )}

                    {/* STEP 1: DATES AND GUESTS */}

                    {step === 1 && (
                        <>
                            <div className="date-grid">
                                <div className="booking-box">
                                    <label>Check-in</label>
                                    <input
                                        type="date"
                                        min={today}
                                        value={checkIn}
                                        onChange={(e) =>
                                            dateChange(e.target.value, "in")
                                        }
                                    />
                                    <small>
                                        {new Date(checkIn + "T00:00:00").toLocaleDateString(
                                            "en-IN",
                                            { weekday: "long" }
                                        )}
                                    </small>
                                </div>

                                <div className="booking-box">
                                    <label>Check-out</label>
                                    <input
                                        type="date"
                                        min={getDateFromDate(checkIn, 1)}
                                        value={checkOut}
                                        onChange={(e) =>
                                            dateChange(e.target.value, "out")
                                        }
                                    />
                                    <small>
                                        {new Date(checkOut + "T00:00:00").toLocaleDateString(
                                            "en-IN",
                                            { weekday: "long" }
                                        )}
                                    </small>
                                </div>

                                <div className="booking-box nights-box">
                                    <label>Nights</label>
                                    <strong>
                                        🌙 {nights} Night{nights > 1 ? "s" : ""}
                                    </strong>
                                </div>
                            </div>

                            <div className="booking-bottom">
                                <div className="guest-section">
                                    <h3>Guests &amp; Rooms</h3>

                                    <div className="guest-box">
                                        <div>
                                            <b>Adults</b>
                                            <small>Age 13 and above</small>
                                        </div>

                                        <div className="guest-controls">
                                            <button
                                                type="button"
                                                disabled={adults <= 1}
                                                onClick={() =>
                                                    setAdults((v) => Math.max(1, v - 1))
                                                }
                                            >
                                                −
                                            </button>
                                            <strong>{adults}</strong>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setAdults((v) => Math.min(10, v + 1))
                                                }
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="guest-box">
                                        <div>
                                            <b>Children</b>
                                            <small>Age 0 to 12</small>
                                        </div>

                                        <div className="guest-controls">
                                            <button
                                                type="button"
                                                disabled={children <= 0}
                                                onClick={() =>
                                                    setChildren((v) => Math.max(0, v - 1))
                                                }
                                            >
                                                −
                                            </button>
                                            <strong>{children}</strong>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setChildren((v) => Math.min(6, v + 1))
                                                }
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="guest-box">
                                        <div>
                                            <b>Rooms</b>
                                            <small>Maximum 5 rooms</small>
                                        </div>

                                        <div className="guest-controls">
                                            <button
                                                type="button"
                                                disabled={rooms <= 1}
                                                onClick={() =>
                                                    setRooms((v) => Math.max(1, v - 1))
                                                }
                                            >
                                                −
                                            </button>
                                            <strong>{rooms}</strong>
                                            <button
                                                type="button"
                                                disabled={rooms >= Math.min(5, availableRooms)}
                                                onClick={() =>
                                                    setRooms((v) =>
                                                        Math.min(5, availableRooms, v + 1)
                                                    )
                                                }
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className={exceedsCapacity || exceedsAvailability ? "booking-warning" : "booking-success"}>
                                        {exceedsAvailability
                                            ? "Not enough rooms available for these dates."
                                            : exceedsCapacity
                                                ? `This room fits ${capacity} guest(s). Add a room or remove guests.`
                                                : "✓ Available for your dates."}
                                    </div>
                                </div>

                                {renderSummary()}
                            </div>
                        </>
                    )}

                    {/* STEP 2: CONTACT DETAILS */}

                    {step === 2 && (
                        <section className="next-step">
                            <h3>Contact Details</h3>

                            <div className="box form-box">
                                <label>Full Name</label>
                                <input
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Enter your full name"
                                />
                            </div>

                            <div className="box form-box">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                />
                            </div>

                            <div className="box form-box">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="Enter your mobile number"
                                />
                            </div>

                            <p className="sec">Special Requests (Optional)</p>

                            <div className="box form-box">
                                <textarea
                                    rows={3}
                                    value={specialRequest}
                                    onChange={(e) => setSpecialRequest(e.target.value)}
                                    placeholder="Any special requests?"
                                />
                            </div>

                            <label className="gsw">
                                <input
                                    type="checkbox"
                                    checked={needGST}
                                    onChange={(e) => setNeedGST(e.target.checked)}
                                />
                                <span>
                                    <b>I need a GST invoice</b>
                                    <small>
                                        Add your business details to get a GST-compliant bill
                                    </small>
                                </span>
                            </label>

                            {needGST && (
                                <div className="gbox">
                                    <div className="box form-box">
                                        <label>GSTIN (15 characters)</label>
                                        <input
                                            maxLength={15}
                                            value={gstin}
                                            placeholder="22AAAAA0000A1Z5"
                                            onChange={(e) =>
                                                setGstin(e.target.value.toUpperCase().trim())
                                            }
                                        />
                                    </div>

                                    <div className="box form-box">
                                        <label>Registered Business Name</label>
                                        <input
                                            value={businessName}
                                            onChange={(e) =>
                                                setBusinessName(e.target.value)
                                            }
                                        />
                                    </div>

                                    <div className="box form-box">
                                        <label>Billing Address</label>
                                        <textarea
                                            rows={2}
                                            value={billingAddress}
                                            onChange={(e) =>
                                                setBillingAddress(e.target.value)
                                            }
                                        />
                                    </div>
                                </div>
                            )}
                        </section>
                    )}

                    {/* STEP 3: BOOKING REVIEW */}

                    {step === 3 && (
                        <section className="next-step">
                            <h3>Booking Summary</h3>

                            <div className="review-card">
                                <div className="review-image"></div>
                                <div>
                                    <b>{ROOM.name}</b>
                                    <small>
                                        {nights} Nights · {adults} Adults · {children} Children · {rooms} Rooms
                                    </small>
                                    <small>
                                        {formatDate(checkIn)} – {formatDate(checkOut)}
                                    </small>
                                </div>
                            </div>

                            <div className="review-details">
                                <div><span>Guest Name</span><b>{fullName}</b></div>
                                <div><span>Email</span><b>{email}</b></div>
                                <div><span>Phone</span><b>{phone}</b></div>
                                <div><span>Check-in</span><b>{formatDate(checkIn)}</b></div>
                                <div><span>Check-out</span><b>{formatDate(checkOut)}</b></div>
                                {needGST && (
                                    <>
                                        <div><span>GSTIN</span><b>{gstin}</b></div>
                                        <div><span>Business</span><b>{businessName}</b></div>
                                    </>
                                )}
                            </div>

                            {renderSummary()}

                            <div className="coupon-box">
                                <input
                                    value={couponInput}
                                    onChange={(e) => setCouponInput(e.target.value)}
                                    placeholder="Coupon code (try URBAN10)"
                                />
                                <button type="button" onClick={applyCoupon}>
                                    Apply
                                </button>
                            </div>

                            {couponMessage && (
                                <p className={discount > 0 ? "coupon-success" : "coupon-error"}>
                                    {couponMessage}
                                </p>
                            )}
                        </section>
                    )}

                    {/* STEP 4: PAYMENT */}

                    {step === 4 && (
                        <section className="next-step">
                            <h3>Choose Payment Method</h3>

                            {[
                                ["card", "Credit / Debit Card", "VISA · RuPay"],
                                ["upi", "UPI", ""],
                                ["net", "Net Banking", ""],
                                ["wal", "Wallets", ""],
                                ["hotel", "Pay at Hotel", ""],
                            ].map(([value, label, detail]) => (
                                <button
                                    type="button"
                                    key={value}
                                    className={`payment-option ${payment === value ? "selected" : ""}`}
                                    onClick={() => {
                                        setPayment(value);
                                        setFormError("");
                                    }}
                                >
                                    {payment === value ? "☑" : "○"} {label}
                                    <span>{detail}</span>
                                </button>
                            ))}

                            {payment === "card" && (
                                <>
                                    <div className="box form-box">
                                        <label>Card Number</label>
                                        <input
                                            inputMode="numeric"
                                            maxLength={19}
                                            value={cardNumber}
                                            onChange={(e) =>
                                                setCardNumber(e.target.value.replace(/[^\d ]/g, ""))
                                            }
                                            placeholder="1234 5678 9012 3456"
                                        />
                                    </div>

                                    <div className="payment-grid">
                                        <div className="box form-box">
                                            <label>Expiry (MM/YY)</label>
                                            <input
                                                maxLength={5}
                                                value={expiry}
                                                onChange={(e) => setExpiry(e.target.value)}
                                                placeholder="08/28"
                                            />
                                        </div>

                                        <div className="box form-box">
                                            <label>CVV</label>
                                            <input
                                                type="password"
                                                maxLength={4}
                                                value={cvv}
                                                onChange={(e) => setCvv(e.target.value)}
                                                placeholder="CVV"
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            {payment === "upi" && (
                                <div className="box form-box">
                                    <label>UPI ID</label>
                                    <input
                                        value={upi}
                                        onChange={(e) => setUpi(e.target.value)}
                                        placeholder="name@bank"
                                    />
                                </div>
                            )}

                            <div className="payment-total">
                                <span>Total Amount</span>
                                <strong>{money(total)}</strong>
                            </div>

                            <p className="payment-note">
                                This is a booking-flow demonstration. Connect a secure payment gateway before accepting real payments.
                            </p>
                        </section>
                    )}

                    {/* STEP 5: CONFIRMATION */}

                    {step === 5 && booking && (
                        <section className="confirmation">
                            <div className="confirmation-tick">✓</div>
                            <h2>Booking Confirmed!</h2>
                            <p>Your booking details have been saved successfully.</p>

                            <div className="confirmation-card">
                                <div><span>Booking ID</span><b>{booking.id}</b></div>
                                <div><span>Guest</span><b>{booking.name}</b></div>
                                <div><span>Email</span><b>{booking.email}</b></div>
                                <div><span>Room</span><b>{ROOM.name} × {booking.rooms}</b></div>
                                <div><span>Check-in</span><b>{formatDate(booking.checkIn)}</b></div>
                                <div><span>Check-out</span><b>{formatDate(booking.checkOut)}</b></div>
                                <div><span>Guests</span><b>{booking.adults} Adults, {booking.children} Children</b></div>
                                {booking.gstin && (
                                    <>
                                        <div><span>GSTIN</span><b>{booking.gstin}</b></div>
                                        <div><span>Business</span><b>{booking.businessName}</b></div>
                                    </>
                                )}
                                <div><span>Payment</span><b>{booking.payment === "hotel" ? "Pay at Hotel" : "Payment details entered (not gateway-verified)"}</b></div>
                                <div className="confirmation-total">
                                    <span>Total Amount</span>
                                    <strong>{money(booking.total)}</strong>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="continue-btn"
                                onClick={() => setStep(6)}
                            >
                                View Booking
                            </button>
                        </section>
                    )}

                    {/* STEP 6: BOOKING DETAILS */}

                    {step === 6 && booking && (
                        <section className="next-step">
                            <h3>My Booking</h3>
                            <div className="confirmation-card">
                                <div><span>Booking ID</span><b>{booking.id}</b></div>
                                <div><span>Guest</span><b>{booking.name}</b></div>
                                <div><span>Email</span><b>{booking.email}</b></div>
                                <div><span>Room</span><b>{ROOM.name} × {booking.rooms}</b></div>
                                <div><span>Dates</span><b>{formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}</b></div>
                                <div><span>Phone</span><b>{booking.phone}</b></div>
                                <div className="confirmation-total">
                                    <span>Total</span>
                                    <strong>{money(booking.total)}</strong>
                                </div>
                            </div>
                            <button
                                type="button"
                                className="previous-btn"
                                onClick={() => setStep(5)}
                            >
                                ← Back
                            </button>
                        </section>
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
                                    ← Back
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

function getDateFromDate(date: string, days: number) {
    const next = new Date(date + "T00:00:00");
    next.setDate(next.getDate() + days);

    return [
        next.getFullYear(),
        String(next.getMonth() + 1).padStart(2, "0"),
        String(next.getDate()).padStart(2, "0"),
    ].join("-");
}
