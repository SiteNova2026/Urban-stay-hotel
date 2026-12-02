import type { Booking, Room } from "./types";

const formatDate = (date: string) => new Date(date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const money = (amount: number) => "₹" + Math.round(amount).toLocaleString("en-IN");

export function BookingConfirmation({ booking, room, onView }: { booking: Booking; room: Room; onView: () => void }) {
  return (
    <section className="confirmation">
      <div className="confirmation-tick">✓</div><h2>Booking Confirmed!</h2><p>Your booking details have been saved successfully.</p>
      <div className="confirmation-card">
        <div><span>Booking ID</span><b>{booking.id}</b></div><div><span>Guest</span><b>{booking.name}</b></div><div><span>Email</span><b>{booking.email}</b></div><div><span>Room</span><b>{room.name} × {booking.rooms}</b></div>
        <div><span>Check-in</span><b>{formatDate(booking.checkIn)}</b></div><div><span>Check-out</span><b>{formatDate(booking.checkOut)}</b></div><div><span>Guests</span><b>{booking.adults} Adult{booking.adults === 1 ? "" : "s"}{booking.children > 0 && `, ${booking.children} Child${booking.children === 1 ? "" : "ren"}`}</b></div>
        {booking.gstin && <><div><span>GSTIN</span><b>{booking.gstin}</b></div><div><span>Business</span><b>{booking.businessName}</b></div></>}
        <div><span>Payment</span><b>{booking.payment === "hotel" ? "Pay at Hotel" : "Payment details entered (not gateway-verified)"}</b></div>
        <div className="confirmation-total"><span>Total Amount</span><strong>{money(booking.total)}</strong></div>
      </div>
      <button type="button" className="continue-btn" onClick={onView}>View Booking</button>
    </section>
  );
}

export function BookingDetailsView({ booking, room, onBack }: { booking: Booking; room: Room; onBack: () => void }) {
  return (
    <section className="next-step"><h3>My Booking</h3>
      <div className="confirmation-card">
        <div><span>Booking ID</span><b>{booking.id}</b></div><div><span>Guest</span><b>{booking.name}</b></div><div><span>Email</span><b>{booking.email}</b></div><div><span>Room</span><b>{room.name} × {booking.rooms}</b></div>
        <div><span>Dates</span><b>{formatDate(booking.checkIn)} – {formatDate(booking.checkOut)}</b></div><div><span>Phone</span><b>{booking.phone}</b></div>
        <div className="confirmation-total"><span>Total</span><strong>{money(booking.total)}</strong></div>
      </div>
      <button type="button" className="previous-btn" onClick={onBack}>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>
    </section>
  );
}
