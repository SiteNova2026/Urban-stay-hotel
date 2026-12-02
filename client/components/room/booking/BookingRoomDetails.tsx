import type { Room } from "./types";
import roomData from "../../../utils/json/room.data.json";

export const money = (amount: number) => "₹" + Math.round(amount).toLocaleString("en-IN");

export default function BookingRoomDetails({
  room,
  availableRooms,
  availabilityError,
}: {
  room: Room;
  availableRooms: number | null;
  availabilityError: boolean;
}) {
  const image = roomData.rooms.find((item) => item.name === room.name)?.image;
  const rates = [
    { guests: 1, price: room.price },
    ...(room.priceForTwo === null ? [] : [{ guests: 2, price: room.priceForTwo }]),
    ...(room.priceForThree === null ? [] : [{ guests: 3, price: room.priceForThree }]),
  ].filter((rate) => rate.guests <= room.guests);

  return (
    <>
      <section className="room-overview">
        <div className="room-image">
          {image && <img src={image} alt={`${room.name} at Urban Stay`} />}
        </div>
        <div className="room-info">
          <h2>{room.name}</h2>
          <p>{room.description}</p>
          <h3>Rates per night<small> + taxes</small></h3>
          <ul className="room-rate-list">
            {rates.map(({ guests, price }) => (
              <li key={guests}>
                <span>{guests} {guests === 1 ? "Person" : "Persons"}</span>
                <strong>{money(price)}</strong>
              </li>
            ))}
          </ul>
          {room.extraPersonCharge > 0 && (
            <p className="room-extra-charge">
              Third-person extra pax charge: {money(room.extraPersonCharge)}
            </p>
          )}
          <span className="available">
            {availabilityError
              ? "Availability unavailable"
              : availableRooms === null
                ? "Checking availability..."
                : `${availableRooms} Rooms Available for your dates`}
          </span>
        </div>
      </section>
      <section className="room-details">
        <div><small>Bed</small><strong>{room.bed}</strong></div>
        <div><small>Room size</small><strong>{room.size} sq.ft</strong></div>
        <div><small>Max guests</small><strong>{room.guests} per room</strong></div>
        <div><small>Extra guest</small><strong>+₹500 / +₹750</strong></div>
      </section>
      <section className="booking-section"><h3>Amenities</h3><div className="amenities">{room.amenities.map((item) => <span key={item}>{item}</span>)}</div></section>
      <section className="booking-section">
        <h3>Policies</h3>
        <div className="policies">
          <span>◷ Check-in: 1:00 PM</span>
          <span>◷ Check-out: 11:00 AM</span>
          <span>⏱ Late check-out: {money(250)} per hour after 11:00 AM</span>
          <span>✓ Free cancellation up to 24 hrs</span>
          <span>▣ Valid photo ID required</span>
          <span>👶 Children under 8 stay free</span>
          <span>No hidden charges</span>
        </div>
      </section>
    </>
  );
}