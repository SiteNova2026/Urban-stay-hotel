"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/components/layout/header";
import UrbanStayLoader from "@/components/layout/UrbanStayLoader";
import "../../styles/rooms.scss";

type BookingDetails = {
  bookingNumber: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  status: string;
  paymentStatus: string;
  paymentType: "ONLINE" | "OFFLINE";
  totalAmount: number | string;
  bookingRooms: {
    roomTypeName: string;
    adults: number;
    childAges: number[];
  }[];
  payments: {
    amount: number | string;
    status: string;
  }[];
};

type BookingApiResponse = {
  success: boolean;
  message: string;
  data?: BookingDetails;
};

const money = (amount: number) =>
  `₹${Math.round(amount).toLocaleString("en-IN")}`;

const formatDate = (value: string) =>
  new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function MyBookingPage() {
  return (
    <Suspense fallback={<UrbanStayLoader />}>
      <MyBookingContent />
    </Suspense>
  );
}

function MyBookingContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch(`/api/booking/${encodeURIComponent(id)}`)
      .then(async (response) => {
        const result: BookingApiResponse = await response.json();
        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Could not load this booking.");
        }
        return result.data;
      })
      .then((result) => {
        if (active) setBooking(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load this booking.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      router.replace("/rooms?loader=1");
    }, 5 * 60 * 1000);

    return () => window.clearTimeout(timeout);
  }, [router]);

  const total = booking ? Number(booking.totalAmount) : 0;
  const paid = booking
    ? booking.payments
      .filter((payment) => payment.status === "SUCCESS")
      .reduce((sum, payment) => sum + Number(payment.amount), 0)
    : 0;
  const roomSummary = booking?.bookingRooms.reduce((counts, room) => {
    counts.set(room.roomTypeName, (counts.get(room.roomTypeName) ?? 0) + 1);
    return counts;
  }, new Map<string, number>());
  const roomDescription = roomSummary
    ? Array.from(roomSummary, ([name, quantity]) => `${name} × ${quantity}`).join(", ")
    : "";

  return (
    <>
      <Header />
      <main className="booking-page">
        <div className="booking-container">
          <div className="booking-heading">
            <a href="/rooms?loader=1" className="back-link">Back to rooms</a>
            <h1>My Booking</h1>
          </div>

          {error ? (
            <div className="warn" role="alert">{error}</div>
          ) : !booking ? (
            <UrbanStayLoader />
          ) : (
            <>
              <div className="confirmation-card">
                <div><span>Booking ID</span><b>{booking.bookingNumber}</b></div>
                <div><span>Guest</span><b>{booking.guestName}</b></div>
                <div><span>Email</span><b>{booking.guestEmail}</b></div>
                <div><span>Room</span><b>{roomDescription}</b></div>
                <div><span>Dates</span><b>{formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}</b></div>
                <div><span>Phone</span><b>{booking.guestPhone}</b></div>
                <div><span>Booking Status</span><b>{booking.status.replace(/_/g, " ")}</b></div>
                <div><span>Payment</span><b>{booking.paymentType === "OFFLINE" ? "Pay at Hotel" : booking.paymentStatus}</b></div>
                <div><span>Amount Paid</span><b>{money(paid)}</b></div>
                <div><span>Pending Balance</span><b>{money(Math.max(total - paid, 0))}</b></div>
                <div className="confirmation-total"><span>Total</span><strong>{money(total)}</strong></div>
              </div>
              <p className="payment-note">You’ll be redirected to the room listing in five minutes.</p>
              <button type="button" className="continue-btn" onClick={() => router.push("/rooms?loader=1")}>
                Back to Rooms
              </button>
            </>
          )}
        </div>
      </main>
    </>
  );
}
