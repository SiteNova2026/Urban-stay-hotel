"use client";

import { useEffect, useState } from "react";

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return formatDate(result);
};

export default function BookingSearch() {
  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1");
  const [rooms, setRooms] = useState("1");
  const [isGuestOpen, setIsGuestOpen] = useState(false);

  useEffect(() => {
    const now = new Date();
    setToday(formatDate(now));
    setCheckIn(formatDate(now));
    setCheckOut(addDays(now, 1));
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsGuestOpen(false);
  };

  return (
    <section className="booking-search" aria-label="Search available rooms">
      <form className="booking-search-form" onSubmit={handleSubmit}>
        <label className="booking-search-field">
          <span className="booking-search-label">Check-in</span>
          <span className="booking-search-control">
            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={(event) => {
                const nextCheckIn = event.target.value;
                setCheckIn(nextCheckIn);
                if (checkOut <= nextCheckIn) {
                  setCheckOut(addDays(new Date(`${nextCheckIn}T00:00:00`), 1));
                }
              }}
              aria-label="Check-in date"
            />
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
          </span>
        </label>

        <label className="booking-search-field">
          <span className="booking-search-label">Check-out</span>
          <span className="booking-search-control">
            <input
              type="date"
              value={checkOut}
              min={checkIn || today}
              onChange={(event) => setCheckOut(event.target.value)}
              aria-label="Check-out date"
            />
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
          </span>
        </label>

        <div className="booking-search-field booking-search-guest">
          <span className="booking-search-label">Guests &amp; Rooms</span>
          <button
            className="booking-search-guest-button"
            type="button"
            aria-expanded={isGuestOpen}
            aria-haspopup="dialog"
            onClick={() => setIsGuestOpen((open) => !open)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </svg>
            <span>{guests} Guest{guests === "1" ? "" : "s"}, {rooms} Room{rooms === "1" ? "" : "s"}</span>
            <svg className={isGuestOpen ? "is-open" : ""} viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {isGuestOpen && (
            <div className="booking-search-guest-panel" role="dialog" aria-label="Select guests and rooms">
              <label>
                <span>Guests</span>
                <select value={guests} onChange={(event) => setGuests(event.target.value)}>
                  {[1, 2, 3, 4, 5, 6].map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Rooms</span>
                <select value={rooms} onChange={(event) => setRooms(event.target.value)}>
                  {[1, 2, 3].map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        <button className="booking-search-submit" type="submit">
          Update Search
        </button>
      </form>
    </section>
  );
}
