"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/* ---------- date helpers ---------- */
const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string) => new Date(`${s}T00:00:00`);
const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return fmt(d);
};
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const label = (s: string) =>
  s ? parse(s).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" }) : "Select date";
const nights = (a: string, b: string) =>
  a && b ? Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000) : 0;

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* ---------- small stepper ---------- */
function Stepper({
  value, min, max, onChange,
}: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="stepper">
      <button type="button" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="Decrease">−</button>
      <strong>{value}</strong>
      <button type="button" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Increase">+</button>
    </div>
  );
}

/* ---------- one month grid ---------- */
function Month({
  month, today, checkIn, checkOut, hover, onPick, onHover,
}: {
  month: Date; today: string; checkIn: string; checkOut: string; hover: string;
  onPick: (d: string) => void; onHover: (d: string) => void;
}) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = Array(first.getDay()).fill(null);
  for (let i = 1; i <= total; i++) cells.push(fmt(new Date(month.getFullYear(), month.getMonth(), i)));

  const rangeEnd = checkOut || (checkIn && hover > checkIn ? hover : "");

  return (
    <div className="cal-month">
      <h4>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h4>
      <div className="cal-grid cal-weekdays">
        {WEEK.map((w) => <span key={w}>{w}</span>)}
      </div>
      <div className="cal-grid">
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const disabled = d < today;
          const cls = [
            "cal-day",
            d === today && "is-today",
            d === checkIn && "is-start",
            d === checkOut && "is-end",
            checkIn && rangeEnd && d > checkIn && d < rangeEnd && "in-range",
          ].filter(Boolean).join(" ");
          return (
            <button
              key={d}
              type="button"
              className={cls}
              disabled={disabled}
              onClick={() => onPick(d)}
              onMouseEnter={() => onHover(d)}
            >
              {parse(d).getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- main component ---------- */
export default function BookingSearch({ action = "/rooms" }: { action?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const rootRef = useRef<HTMLElement>(null);

  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [hover, setHover] = useState("");
  const [view, setView] = useState<Date>(new Date());

  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [childAges, setChildAges] = useState<number[]>([]);

  const [calOpen, setCalOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);

  /* defaults + restore from URL */
  useEffect(() => {
    const now = new Date();
    const t = fmt(now);
    setToday(t);

    const ci = params.get("checkIn");
    const co = params.get("checkOut");
    const validIn = ci && ci >= t ? ci : t;
    const validOut = co && co > validIn ? co : addDays(validIn, 1);
    setCheckIn(validIn);
    setCheckOut(validOut);
    setView(new Date(parse(validIn).getFullYear(), parse(validIn).getMonth(), 1));

    setRooms(Number(params.get("rooms")) || 1);
    setAdults(Number(params.get("adults")) || 2);
    const ages = params.get("ages");
    setChildAges(ages ? ages.split(",").map(Number).filter((n) => !Number.isNaN(n)) : []);
  }, [params]);

  /* close popups on outside click / Esc */
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setCalOpen(false);
        setGuestOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setCalOpen(false); setGuestOpen(false); }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  /* calendar pick: 1st click = check-in, 2nd click = check-out */
  const pickDate = (d: string) => {
    if (!checkIn || (checkIn && checkOut && !hover) || (checkIn && checkOut)) {
      // start a new range
      if (checkIn && checkOut) {
        setCheckIn(d);
        setCheckOut("");
        return;
      }
    }
    if (!checkIn || d <= checkIn) {
      setCheckIn(d);
      setCheckOut("");
    } else {
      setCheckOut(d);
      setHover("");
      setCalOpen(false);
    }
  };

  /* children */
  const setChildren = (n: number) =>
    setChildAges((prev) => (n > prev.length ? [...prev, ...Array(n - prev.length).fill(3)] : prev.slice(0, n)));
  const setAge = (i: number, age: number) =>
    setChildAges((prev) => prev.map((a, idx) => (idx === i ? age : a)));

  const guestSummary =
    `${adults} Adult${adults > 1 ? "s" : ""}` +
    (childAges.length ? `, ${childAges.length} Child${childAges.length > 1 ? "ren" : ""}` : "") +
    `, ${rooms} Room${rooms > 1 ? "s" : ""}`;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!checkIn || !checkOut) {
      setCalOpen(true);
      return;
    }
    setCalOpen(false);
    setGuestOpen(false);

    const q = new URLSearchParams({
      checkIn,
      checkOut,
      rooms: String(rooms),
      adults: String(adults),
      children: String(childAges.length),
    });
    if (childAges.length) q.set("ages", childAges.join(","));
    router.push(`${action}?${q.toString()}`);
  };

  const canGoPrev = view > new Date(parse(today || fmt(new Date())).getFullYear(), parse(today || fmt(new Date())).getMonth(), 1);

  return (
    <section className="booking-search" aria-label="Search available rooms" ref={rootRef}>
      <form className="booking-search-form" onSubmit={handleSubmit}>
        {/* Check-in */}
        <div className="booking-search-field">
          <span className="booking-search-label">Check-in</span>
          <button
            type="button"
            className="booking-search-trigger"
            aria-expanded={calOpen}
            onClick={() => { setCalOpen(true); setGuestOpen(false); }}
          >
            <span>{label(checkIn)}</span>
            <CalendarIcon />
          </button>
        </div>

        {/* Check-out */}
        <div className="booking-search-field">
          <span className="booking-search-label">Check-out</span>
          <button
            type="button"
            className="booking-search-trigger"
            aria-expanded={calOpen}
            onClick={() => { setCalOpen(true); setGuestOpen(false); }}
          >
            <span>{label(checkOut)}</span>
            <CalendarIcon />
          </button>
        </div>

        {/* Guests & rooms */}
        <div className="booking-search-field booking-search-guest">
          <span className="booking-search-label">Guests &amp; Rooms</span>
          <button
            className="booking-search-guest-button"
            type="button"
            aria-expanded={guestOpen}
            aria-haspopup="dialog"
            onClick={() => { setGuestOpen((o) => !o); setCalOpen(false); }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </svg>
            <span>{guestSummary}</span>
            <svg className={guestOpen ? "is-open" : ""} viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {guestOpen && (
            <div className="booking-search-guest-panel" role="dialog" aria-label="Select rooms and guests">
              <div className="gp-row">
                <b>Room</b>
                <Stepper value={rooms} min={1} max={5} onChange={setRooms} />
              </div>
              <div className="gp-row">
                <b>Adults</b>
                <Stepper value={adults} min={1} max={10} onChange={setAdults} />
              </div>
              <div className="gp-row">
                <div>
                  <b>Children</b>
                  <small>0 - 17 Years Old</small>
                </div>
                <Stepper value={childAges.length} min={0} max={6} onChange={setChildren} />
              </div>

              {childAges.length > 0 && (
                <>
                  <p className="gp-note">
                    Please provide right number of children along with their right age for best options and prices.
                  </p>
                  <hr />
                  <p className="gp-subtitle">Age of Children</p>
                  <div className="gp-ages">
                    {childAges.map((age, i) => (
                      <label key={i}>
                        <b>Child {i + 1}</b>
                        <select value={age} onChange={(e) => setAge(i, Number(e.target.value))}>
                          {Array.from({ length: 18 }, (_, a) => (
                            <option key={a} value={a}>{a === 0 ? "< 1 yr" : `${a} yr${a > 1 ? "s" : ""}`}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                </>
              )}

              <button type="button" className="gp-apply" onClick={() => setGuestOpen(false)}>
                Apply
              </button>
            </div>
          )}
        </div>

        <button className="booking-search-submit" type="submit">
          Update Search
        </button>

        {/* Calendar popup */}
        {calOpen && (
          <div className="booking-calendar" role="dialog" aria-label="Select dates" onMouseLeave={() => setHover("")}>
            <div className="cal-nav">
              <button type="button" onClick={() => setView(addMonths(view, -1))} disabled={!canGoPrev} aria-label="Previous month">‹</button>
              <button type="button" onClick={() => setView(addMonths(view, 1))} aria-label="Next month">›</button>
            </div>
            <div className="cal-months">
              <Month month={view} today={today} checkIn={checkIn} checkOut={checkOut} hover={hover} onPick={pickDate} onHover={setHover} />
              <Month month={addMonths(view, 1)} today={today} checkIn={checkIn} checkOut={checkOut} hover={hover} onPick={pickDate} onHover={setHover} />
            </div>
            <div className="cal-footer">
              <span>
                {checkIn && checkOut
                  ? `${nights(checkIn, checkOut)} night${nights(checkIn, checkOut) > 1 ? "s" : ""}`
                  : checkIn ? "Select check-out date" : "Select check-in date"}
              </span>
              <button type="button" onClick={() => setCalOpen(false)}>Done</button>
            </div>
          </div>
        )}
      </form>
    </section>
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