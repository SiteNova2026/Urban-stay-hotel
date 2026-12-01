import type { Room } from "./types";
import { BookingPriceSummary } from "./BookingSteps";

const getDate = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const getDateFromDate = (date: string, days: number) => {
  const next = new Date(date + "T00:00:00");
  next.setDate(next.getDate() + days);
  return [
    next.getFullYear(),
    String(next.getMonth() + 1).padStart(2, "0"),
    String(next.getDate()).padStart(2, "0"),
  ].join("-");
};

type Props = {
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  rooms: number;
  room: Room;
  availableRooms: number;
  capacity: number;
  exceedsCapacity: boolean;
  exceedsAvailability: boolean;
  rate: number;
  subtotal: number;
  discount: number;
  discountAmount: number;
  gstRate: number;
  gst: number;
  total: number;
  onDateChange: (value: string, type: "in" | "out") => void;
  onAdultsChange: (value: number) => void;
  onChildrenChange: (value: number) => void;
  onRoomsChange: (value: number) => void;
};

export default function BookingDatesStep({
  checkIn,
  checkOut,
  nights,
  adults,
  children,
  rooms,
  room,
  availableRooms,
  capacity,
  exceedsCapacity,
  exceedsAvailability,
  rate,
  subtotal,
  discount,
  discountAmount,
  gstRate,
  gst,
  total,
  onDateChange,
  onAdultsChange,
  onChildrenChange,
  onRoomsChange,
}: Props) {
  return (
    <>
      <div className="date-grid">
        <div className="booking-box">
          <label>Check-in</label>
          <input
            type="date"
            min={getDate(0)}
            value={checkIn}
            onChange={(event) => onDateChange(event.target.value, "in")}
          />
          <small>
            {new Date(checkIn + "T00:00:00").toLocaleDateString("en-IN", {
              weekday: "long",
            })}
          </small>
        </div>

        <div className="booking-box">
          <label>Check-out</label>
          <input
            type="date"
            min={getDateFromDate(checkIn, 1)}
            value={checkOut}
            onChange={(event) => onDateChange(event.target.value, "out")}
          />
          <small>
            {new Date(checkOut + "T00:00:00").toLocaleDateString("en-IN", {
              weekday: "long",
            })}
          </small>
        </div>

        <div className="booking-box nights-box">
          <label>Nights</label>
          <strong>
            🌙 {nights} Night{nights > 1 ? "s" : ""}
          </strong>
        </div>
      </div>

      <h3 className="booking-bottom-h3">Guests &amp; Rooms</h3>
      <div className="booking-bottom">
        <div className="guest-section">
          <div className="guest-box">
            <div>
              <b>Adults</b>
              <small>Age 13 and above</small>
            </div>
            <div className="guest-controls">
              <button
                type="button"
                disabled={adults <= 1}
                onClick={() => onAdultsChange(Math.max(1, adults - 1))}
              >
                −
              </button>
              <strong>{adults}</strong>
              <button
                type="button"
                onClick={() => onAdultsChange(Math.min(10, adults + 1))}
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
                onClick={() => onChildrenChange(Math.max(0, children - 1))}
              >
                −
              </button>
              <strong>{children}</strong>
              <button
                type="button"
                onClick={() => onChildrenChange(Math.min(6, children + 1))}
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
                onClick={() => onRoomsChange(Math.max(1, rooms - 1))}
              >
                −
              </button>
              <strong>{rooms}</strong>
              <button
                type="button"
                disabled={rooms >= Math.min(5, availableRooms)}
                onClick={() =>
                  onRoomsChange(Math.min(5, availableRooms, rooms + 1))
                }
              >
                +
              </button>
            </div>
          </div>

          <div
            className={
              exceedsCapacity || exceedsAvailability
                ? "booking-warning"
                : "booking-success"
            }
          >
            {exceedsAvailability
              ? "Not enough rooms available for these dates."
              : exceedsCapacity
                ? `This room fits ${capacity} guest(s). Add a room or remove guests.`
                : "✓ Available for your dates."}
          </div>
        </div>

        <BookingPriceSummary
          rate={rate}
          nights={nights}
          rooms={rooms}
          subtotal={subtotal}
          discount={discount}
          discountAmount={discountAmount}
          gstRate={gstRate}
          gst={gst}
          total={total}
        />
      </div>
    </>
  );
}
