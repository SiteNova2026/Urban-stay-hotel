
"use client";

import { useState } from "react";
import Header from "@/components/layout/header";
import "../styles/rooms.scss";

export default function RoomsPage() {
    const [checkIn, setCheckIn] = useState("2026-12-02");
    const [checkOut, setCheckOut] = useState("2026-12-04");
    const [adults, setAdults] = useState(2);
    const [rooms, setRooms] = useState(1);
    const [step, setStep] = useState(1);

    const price = 2000;
    const gstRate = 0.05;

    const nights = Math.max(
        1,
        Math.ceil(
            (new Date(checkOut).getTime() -
                new Date(checkIn).getTime()) /
                (1000 * 60 * 60 * 24)
        )
    );

    const subtotal = price * nights * rooms;
    const gst = subtotal * gstRate;
    const total = subtotal + gst;

    const money = (amount: number) =>
        "₹" + amount.toLocaleString("en-IN");

    return (
        <>
            <Header />

            <main className="booking-page">
                <div className="booking-container">

                    {/* Page Heading */}
                    <div className="booking-heading">
                        <a href="/rooms" className="back-link">
                            ← Back to rooms
                        </a>
                        <h1>Book Your Stay</h1>
                    </div>

                    {/* Room Information */}
                    <section className="room-overview">
                        <div className="room-image"></div>

                        <div className="room-info">
                            <h2>Single Room</h2>
                            <p>
                                Cozy and comfortable room perfect for
                                solo travelers.
                            </p>

                            <h3>
                                {money(price)}
                                <small> / night + taxes</small>
                            </h3>

                            <span className="available">
                                2 Rooms Available for your dates
                            </span>
                        </div>
                    </section>

                    {/* Room Details */}
                    <section className="room-details">
                        <div>
                            <small>Bed</small>
                            <strong>1 Single bed</strong>
                        </div>

                        <div>
                            <small>Room size</small>
                            <strong>120 sq.ft</strong>
                        </div>

                        <div>
                            <small>Max guests</small>
                            <strong>1 per room</strong>
                        </div>

                        <div>
                            <small>Extra guest</small>
                            <strong>+₹500 / +₹750</strong>
                        </div>
                    </section>

                    {/* Amenities */}
                    <section className="booking-section">
                        <h3>Amenities</h3>

                        <div className="amenities">
                            {[
                                "WiFi",
                                "AC",
                                "TV",
                                "Hot water",
                                "Daily housekeeping",
                                "Free toiletries",
                            ].map((item) => (
                                <span key={item}>{item}</span>
                            ))}
                        </div>
                    </section>

                    {/* Policies */}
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

                    {/* Booking Steps */}
                    <div className="booking-steps">
                        {["Dates", "Guests", "Review", "Payment"].map(
                            (item, index) => (
                                <div
                                    key={item}
                                    className={
                                        step === index + 1
                                            ? "step active"
                                            : step > index + 1
                                            ? "step completed"
                                            : "step"
                                    }
                                >
                                    <span>
                                        {step > index + 1
                                            ? "✓"
                                            : index + 1}
                                    </span>
                                    <small>{item}</small>
                                </div>
                            )
                        )}
                    </div>

                    {/* Step 1: Dates */}
                    {step === 1 && (
                        <>
                            <div className="date-grid">
                                <div className="booking-box">
                                    <label>Check-in</label>
                                    <input
                                        type="date"
                                        value={checkIn}
                                        onChange={(e) => {
                                            setCheckIn(e.target.value);
                                            if (
                                                e.target.value >= checkOut
                                            ) {
                                                const next = new Date(
                                                    e.target.value + "T00:00:00"
                                                );
                                                next.setDate(next.getDate() + 1);
                                                setCheckOut(
                                                    next.toLocaleDateString(
                                                        "en-CA"
                                                    )
                                                );
                                            }
                                        }}
                                    />
                                    <small>
                                        {new Date(
                                            checkIn + "T00:00:00"
                                        ).toLocaleDateString("en-IN", {
                                            weekday: "long",
                                        })}
                                    </small>
                                </div>

                                <div className="booking-box">
                                    <label>Check-out</label>
                                    <input
                                        type="date"
                                        min={checkIn}
                                        value={checkOut}
                                        onChange={(e) =>
                                            setCheckOut(e.target.value)
                                        }
                                    />
                                    <small>
                                        {new Date(
                                            checkOut + "T00:00:00"
                                        ).toLocaleDateString("en-IN", {
                                            weekday: "long",
                                        })}
                                    </small>
                                </div>

                                <div className="booking-box nights-box">
                                    <label>Nights</label>
                                    <strong>🌙 {nights} Nights</strong>
                                </div>
                            </div>

                            {/* Guests and Price */}
                            <div className="booking-bottom">

                                <div className="guest-section">
                                    <h3>Guests &amp; Rooms</h3>

                                    <div className="guest-box">
                                        <span>
                                            👤 {adults} Adults · {rooms} Room
                                            {rooms > 1 ? "s" : ""}
                                        </span>

                                        <div className="guest-controls">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setAdults((v) =>
                                                        Math.max(1, v - 1)
                                                    )
                                                }
                                            >
                                                −
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setAdults((v) =>
                                                        Math.min(10, v + 1)
                                                    )
                                                }
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="guest-box">
                                        <span>Rooms</span>

                                        <div className="guest-controls">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setRooms((v) =>
                                                        Math.max(1, v - 1)
                                                    )
                                                }
                                            >
                                                −
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setRooms((v) =>
                                                        Math.min(2, v + 1)
                                                    )
                                                }
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="booking-warning">
                                        {adults > rooms
                                            ? "This room fits max 1 guest. Add a room or remove guests."
                                            : "✓ Available for your dates."}
                                    </div>
                                </div>

                                {/* Price Summary */}
                                <div className="price-summary">
                                    <h3>Price Summary</h3>

                                    <div>
                                        <span>
                                            {money(price)} × {nights} Nights
                                        </span>
                                        <span>{money(subtotal)}</span>
                                    </div>

                                    <div>
                                        <span>GST (5%)</span>
                                        <span>{money(gst)}</span>
                                    </div>

                                    <div className="total-row">
                                        <strong>Total Amount</strong>
                                        <strong>{money(total)}</strong>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Step 2: Guest Details */}
                    {step === 2 && (
                        <section className="next-step">
                            <h3>Guest Details</h3>

                            <label>Full Name</label>
                            <input type="text" placeholder="Enter your name" />

                            <label>Email Address</label>
                            <input type="email" placeholder="Enter your email" />

                            <label>Phone Number</label>
                            <input type="tel" placeholder="Enter phone number" />
                        </section>
                    )}

                    {/* Step 3: Review */}
                    {step === 3 && (
                        <section className="next-step">
                            <h3>Booking Review</h3>
                            <p>Room: Single Room</p>
                            <p>Check-in: {checkIn}</p>
                            <p>Check-out: {checkOut}</p>
                            <p>Guests: {adults}</p>
                            <h3>Total: {money(total)}</h3>
                        </section>
                    )}

                    {/* Step 4: Payment */}
                    {step === 4 && (
                        <section className="next-step">
                            <h3>Payment</h3>
                            <label>
                                <input type="radio" name="payment" defaultChecked />
                                UPI
                            </label>
                            <label>
                                <input type="radio" name="payment" />
                                Credit / Debit Card
                            </label>
                            <label>
                                <input type="radio" name="payment" />
                                Pay at Hotel
                            </label>
                            <h3>Total: {money(total)}</h3>
                        </section>
                    )}

                    {/* Navigation */}
                    <div className="booking-actions">
                        {step > 1 && (
                            <button
                                className="previous-btn"
                                type="button"
                                onClick={() => setStep((v) => v - 1)}
                            >
                                Back
                            </button>
                        )}

                        {step < 4 && (
                            <button
                                className="continue-btn"
                                type="button"
                                onClick={() => {
                                    if (adults > rooms) return;
                                    setStep((v) => v + 1);
                                }}
                            >
                                Continue
                            </button>
                        )}

                        {step === 4 && (
                            <button
                                className="continue-btn"
                                type="button"
                                onClick={() =>
                                    alert("Connect your payment gateway to confirm booking.")
                                }
                            >
                                Confirm Booking · {money(total)}
                            </button>
                        )}
                    </div>

                </div>
            </main>
        </>
    );
}
