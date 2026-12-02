"use client";

import { useEffect, useRef, useState } from "react";
import type { Room } from "./types";
import { BookingPriceSummary } from "./BookingSteps";

const formatDate = (date: Date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, "0"),
  String(date.getDate()).padStart(2, "0"),
].join("-");

const parseDate = (value: string) => new Date(`${value}T00:00:00`);

const startOfMonth = (value: string) => {
  const date = parseDate(value);
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

const addMonths = (date: Date, amount: number) =>
  new Date(date.getFullYear(), date.getMonth() + amount, 1);

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function CalendarMonth({
  month,
  today,
  checkIn,
  checkOut,
  hover,
  onPick,
  onHover,
}: {
  month: Date;
  today: string;
  checkIn: string;
  checkOut: string;
  hover: string;
  onPick: (date: string) => void;
  onHover: (date: string) => void;
}) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const days: (string | null)[] = Array(firstDay.getDay()).fill(null);

  for (let day = 1; day <= dayCount; day++) {
    days.push(formatDate(new Date(month.getFullYear(), month.getMonth(), day)));
  }

  const rangeEnd = checkOut || (checkIn && hover > checkIn ? hover : "");

  return (
    <div className="cal-month">
      <h4>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h4>
      <div className="cal-grid cal-weekdays">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="cal-grid">
        {days.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />;

          const classes = [
            "cal-day",
            day === today && "is-today",
            day === checkIn && "is-start",
            day === checkOut && "is-end",
            checkIn && rangeEnd && day > checkIn && day < rangeEnd && "in-range",
          ].filter(Boolean).join(" ");

          return (
            <button
              key={day}
              type="button"
              className={classes}
              disabled={day < today}
              onClick={() => onPick(day)}
              onMouseEnter={() => onHover(day)}
            >
              {parseDate(day).getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type Props = {
  today: string;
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
  today,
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
  const dateGridRef = useRef<HTMLDivElement>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [selectingCheckout, setSelectingCheckout] = useState(false);
  const [hover, setHover] = useState("");
  const [view, setView] = useState(() => startOfMonth(checkIn || today));

  const openCalendar = () => {
    setView(startOfMonth(checkIn || today));
    setSelectingCheckout(false);
    setCalendarOpen(true);
  };

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (dateGridRef.current && !dateGridRef.current.contains(event.target as Node)) {
        setCalendarOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCalendarOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const pickDate = (date: string) => {
    if (!selectingCheckout || date <= checkIn) {
      onDateChange(date, "in");
      setSelectingCheckout(true);
      return;
    }

    onDateChange(date, "out");
    setSelectingCheckout(false);
    setCalendarOpen(false);
    setHover("");
  };

  const canGoToPreviousMonth =
    view > startOfMonth(today || formatDate(new Date()));
  const displayedCheckOut = selectingCheckout ? "" : checkOut;

  return (
    <>
      <div className="date-grid" ref={dateGridRef}>
        <div className="booking-box">
          <label>Check-in</label>
          <button
            type="button"
            className="booking-search-trigger booking-date-trigger"
            aria-expanded={calendarOpen}
            onClick={openCalendar}
          >
            <span>
              {checkIn
                ? parseDate(checkIn).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                  })
                : "Select date"}
            </span>
            <CalendarIcon />
          </button>
          <small>
            {new Date(checkIn + "T00:00:00").toLocaleDateString("en-IN", {
              weekday: "long",
            })}
          </small>
        </div>

        <div className="booking-box">
          <label>Check-out</label>
          <button
            type="button"
            className="booking-search-trigger booking-date-trigger"
            aria-expanded={calendarOpen}
            onClick={openCalendar}
          >
            <span>
              {checkOut
                ? parseDate(checkOut).toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "short",
                  })
                : "Select date"}
            </span>
            <CalendarIcon />
          </button>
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

        {calendarOpen && (
          <div
            className="booking-calendar booking-step-calendar"
            role="dialog"
            aria-label="Select check-in and check-out dates"
            onMouseLeave={() => setHover("")}
          >
            <div className="cal-nav">
              <button
                type="button"
                onClick={() => setView(addMonths(view, -1))}
                disabled={!canGoToPreviousMonth}
                aria-label="Previous month"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setView(addMonths(view, 1))}
                aria-label="Next month"
              >
                ›
              </button>
            </div>
            <div className="cal-months">
              <CalendarMonth
                month={view}
                today={today}
                checkIn={checkIn}
                checkOut={displayedCheckOut}
                hover={hover}
                onPick={pickDate}
                onHover={setHover}
              />
              <CalendarMonth
                month={addMonths(view, 1)}
                today={today}
                checkIn={checkIn}
                checkOut={displayedCheckOut}
                hover={hover}
                onPick={pickDate}
                onHover={setHover}
              />
            </div>
            <div className="cal-footer">
              <span>
                {selectingCheckout
                  ? "Select check-out date"
                  : `${nights} night${nights === 1 ? "" : "s"}`}
              </span>
              <button type="button" onClick={() => setCalendarOpen(false)}>Done</button>
            </div>
          </div>
        )}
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

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}
