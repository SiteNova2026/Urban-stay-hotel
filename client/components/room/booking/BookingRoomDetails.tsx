import type { Room } from "./types";

export const money = (amount: number) => "₹" + Math.round(amount).toLocaleString("en-IN");

export default function BookingRoomDetails({ room, selectedRooms }: { room: Room; selectedRooms: number }) {
  return (
    <>
      <section className="room-overview">
        <div className="room-image"></div>
        <div className="room-info">
          <h2>{room.name}</h2>
          <p>{room.description}</p>
          <h3>{money(room.price)}<small> / night + taxes</small></h3>
          <span className="available">{room.available - selectedRooms + 1} Rooms Available for your dates</span>
        </div>
      </section>
      <section className="room-details">
        <div><small>Bed</small><strong>{room.bed}</strong></div>
        <div><small>Room size</small><strong>{room.size} sq.ft</strong></div>
        <div><small>Max guests</small><strong>{room.guests} per room</strong></div>
        <div><small>Extra guest</small><strong>+₹500 / +₹750</strong></div>
      </section>
      <section className="booking-section"><h3>Amenities</h3><div className="amenities">{room.amenities.map((item) => <span key={item}>{item}</span>)}</div></section>
      <section className="booking-section"><h3>Policies</h3><div className="policies"><span>◷ Check-in: 12:00 PM</span><span>◷ Check-out: 11:00 AM</span><span>✓ Free cancellation up to 24 hrs</span><span>▣ Valid photo ID required</span><span>👶 Children under 12 stay free</span><span>No hidden charges</span></div></section>
    </>
  );
}
