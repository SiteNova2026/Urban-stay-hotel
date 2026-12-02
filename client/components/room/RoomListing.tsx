"use client";

import contact from "../../utils/json/contact.json";
import roomData from "../../utils/json/room.data.json";
import { roomListing, searchBooking } from "../../utils/api/bookingapi";
import type { RoomAvailability } from "../../modules/room/room.types"
import UrbanStayLoader from "../layout/UrbanStayLoader";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ApiRoom } from "../../modules/room/room.types";


const defaultMinimumPrice = roomData.filters.minPrice;
const defaultMaximumPrice = roomData.filters.maxPrice;
const minimumRoomsLoaderDuration = 2300;
const formatRoomDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

type Room = Omit<ApiRoom, "priceForOne" | "priceForTwo" | "priceForThree" | "extraPersonCharge"> & {
  priceForOne: number;
  priceForTwo: number | null;
  priceForThree: number | null;
  extraPersonCharge: number;
  image: string;
  amenities: string[];
};

export default function RoomListing() {
  const params = useSearchParams();
  const checkIn = params.get("checkIn") ?? "";
  const checkOut = params.get("checkOut") ?? "";
  const requestedRooms = Number(params.get("rooms")) || 1;
  const adults = Number(params.get("adults")) || 2;
  const childAgesParam = params.get("ages") ?? "";
  const hasSearchDates = Boolean(checkIn && checkOut && checkOut > checkIn);

  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(defaultMaximumPrice);
  const [sortBy, setSortBy] = useState("recommended");
  const [roomsData, setRoomsData] = useState<Room[]>([]);
  const [availability, setAvailability] = useState<RoomAvailability[] | null>(null);
  const [availabilityError, setAvailabilityError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isNavigatingToBooking, setIsNavigatingToBooking] = useState(false);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [initialStayDates] = useState(() => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return {
      checkIn: formatRoomDate(today),
      checkOut: formatRoomDate(tomorrow),
    };
  });
  const reloadRoomsRef = useRef<() => void>(() => { });
  const refreshAvailabilityRef = useRef<() => void>(() => { });
  const availabilityCheckIn = hasSearchDates ? checkIn : initialStayDates?.checkIn ?? "";
  const availabilityCheckOut = hasSearchDates ? checkOut : initialStayDates?.checkOut ?? "";


  useEffect(() => {
    let active = true;
    let requestInProgress = false;

    const fetchRooms = () => {
      if (requestInProgress) return;
      requestInProgress = true;

      void (async () => {
        await Promise.resolve();
        if (!active) {
          requestInProgress = false;
          return;
        }

        setIsNavigatingToBooking(false);
        setIsLoadingRooms(true);
        const loaderStartedAt = Date.now();
        try {
          const apiRooms: ApiRoom[] = await roomListing();
          if (!active) return;

          const rooms = apiRooms.map((room) => {
            const presentation = roomData.rooms.find((item) => item.name === room.name);
            return {
              ...room,
              priceForOne: Number(room.priceForOne),
              priceForTwo: room.priceForTwo === null ? null : Number(room.priceForTwo),
              priceForThree: room.priceForThree === null ? null : Number(room.priceForThree),
              extraPersonCharge: Number(room.extraPersonCharge),
              image: presentation?.image ?? "/images/bed-2.jpg",
              amenities: presentation?.amenities ?? [],
            };
          });

          setRoomsData(rooms);
          if (rooms.length > 0) {
            setMaxPrice(Math.max(...rooms.map((room) => room.priceForOne)));
          }
        } catch (error) {
          if (active) console.error("Error loading rooms:", error);
        } finally {
          const remainingLoaderTime = minimumRoomsLoaderDuration - (Date.now() - loaderStartedAt);
          if (remainingLoaderTime > 0) {
            await new Promise<void>((resolve) => window.setTimeout(resolve, remainingLoaderTime));
          }
          requestInProgress = false;
          if (active) setIsLoadingRooms(false);
        }
      })();
    };

    const refreshOnReturn = () => {
      fetchRooms();
      refreshAvailabilityRef.current();
    };
    const refreshOnPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) refreshOnReturn();
    };
    reloadRoomsRef.current = fetchRooms;
    fetchRooms();
    window.addEventListener("popstate", refreshOnReturn);
    window.addEventListener("pageshow", refreshOnPageShow);

    return () => {
      active = false;
      window.removeEventListener("popstate", refreshOnReturn);
      window.removeEventListener("pageshow", refreshOnPageShow);
    };
  }, []);

  useEffect(() => {
    if (params.get("loader") === "1") {
      reloadRoomsRef.current();
      refreshAvailabilityRef.current();
    }
  }, [params]);

  useEffect(() => {
    if (params.get("loader") !== "1") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("loader");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [params]);

  useEffect(() => {
    refreshAvailabilityRef.current = () => { };

    let active = true;
    let requestId = 0;
    const refreshAvailability = async () => {
      const currentRequestId = ++requestId;
      setIsSearching(true);
      setAvailability(null);
      setAvailabilityError("");

      try {
        const results = await searchBooking({
          checkIn: availabilityCheckIn,
          checkOut: availabilityCheckOut,
          rooms: requestedRooms,
          adults,
          childAges: childAgesParam
            ? childAgesParam.split(",").map(Number).filter((age) => Number.isFinite(age))
            : [],
        });
        if (active && currentRequestId === requestId) setAvailability(results);
      } catch (error: unknown) {
        if (active && currentRequestId === requestId) {
          setAvailability([]);
          setAvailabilityError(
            error instanceof Error ? error.message : "Could not check room availability.",
          );
        }
      } finally {
        if (active && currentRequestId === requestId) setIsSearching(false);
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void refreshAvailability();
    };
    refreshAvailabilityRef.current = () => { void refreshAvailability(); };

    void refreshAvailability();
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      active = false;
      refreshAvailabilityRef.current = () => { };
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [adults, availabilityCheckIn, availabilityCheckOut, childAgesParam, requestedRooms]);

  const availabilityByRoomId = useMemo(
    () => new Map(availability?.map((room) => [room.roomTypeId, room] as const) ?? []),
    [availability],
  );

  const minimumPrice = roomsData.length
    ? Math.min(...roomsData.map((room) => room.priceForOne))
    : defaultMinimumPrice;
  const maximumPrice = roomsData.length
    ? Math.max(...roomsData.map((room) => room.priceForOne))
    : defaultMaximumPrice;

  const toggleType = (name: string) => {
    setSelectedTypes((current) =>
      current.includes(name)
        ? current.filter((roomName) => roomName !== name)
        : [...current, name],
    );
  };

  const rooms = useMemo(() => {
    const totalGuests = adults + childAgesParam
      .split(",")
      .filter(Boolean).length;

    const filtered = roomsData.filter((room) => {
      const matchesType =
        selectedTypes.length === 0 ||
        selectedTypes.includes(room.name);

      const matchesOccupancy =
        !hasSearchDates || room.maxOccupancy >= Math.ceil(totalGuests / requestedRooms);

      const matchesPrice = room.priceForOne <= maxPrice;

      return (
        matchesType &&
        matchesOccupancy &&
        matchesPrice
      );
    });

    if (sortBy === "price-low") {
      return [...filtered].sort(
        (a, b) => a.priceForOne - b.priceForOne
      );
    }

    if (sortBy === "price-high") {
      return [...filtered].sort(
        (a, b) => b.priceForOne - a.priceForOne
      );
    }

    return filtered;

  }, [
    adults, childAgesParam, hasSearchDates, maxPrice, requestedRooms, roomsData, selectedTypes, sortBy
  ]);

  return (
    <>
      {(isNavigatingToBooking || isLoadingRooms) && <UrbanStayLoader />}
      <section className="rooms-listing" aria-labelledby="rooms-title">
        <div className="rooms-listing-inner">
          {isSearching && (
            <div className="rooms-status " role="status">
              <span className="rooms-status-spinner" aria-hidden="true" />
              Checking room availability...
            </div>
          )}
          <div className="rooms-listing-heading">
            <h1 id="rooms-title">Our Rooms</h1>
            <p>Find the perfect room for your stay</p>
          </div>

          <div className="rooms-catalog">
            <aside className="rooms-filters" aria-label="Room filters">
              <fieldset>
                <legend>Room Type</legend>
                {roomsData.map((room) => (
                  <label key={room.name}>
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(room.name)}
                      onChange={() => toggleType(room.name)}
                    />
                    <span>{room.name}</span>
                  </label>
                ))}
              </fieldset>

              <fieldset>
                <legend>Max Price / Night</legend>
                <output>Up to &#8377;{maxPrice.toLocaleString("en-IN")}</output>
                <input
                  className="rooms-price-range"
                  type="range"
                  min={minimumPrice}
                  max={maximumPrice}
                  step="500"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(Number(event.target.value))}
                  aria-label="Maximum price per night"
                />
              </fieldset>

              <fieldset>
                <legend>Sort By</legend>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                  <option value="recommended">Recommended</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </fieldset>
            </aside>

            <div className="rooms-grid" aria-live="polite">
              {availabilityError && <p role="alert">{availabilityError}</p>}
              {!isSearching && !isLoadingRooms && !availabilityError && rooms.length === 0 && (
                <div className="rooms-empty">
                  <svg viewBox="0 0 64 64" aria-hidden="true">
                    <rect x="14" y="8" width="36" height="48" rx="2" />
                    <path d="M20 16h6v6h-6zM29 16h6v6h-6zM38 16h6v6h-6zM20 27h6v6h-6zM29 27h6v6h-6zM38 27h6v6h-6z" />
                    <path d="M27 56V44h10v12M8 56h48" />
                  </svg>
                  <h3>No rooms available</h3>
                  <p>
                    We couldn't find a room for your selected dates and guests.
                    Try different dates or add another room.
                  </p>
                </div>
              )}
              {rooms.map((room) => {
                const roomAvailability = availabilityByRoomId.get(room.id);
                const hasAvailabilityDates = Boolean(availabilityCheckIn && availabilityCheckOut);
                const bookingDisabled = hasAvailabilityDates && (
                  isSearching ||
                  Boolean(availabilityError) ||
                  !roomAvailability ||
                  roomAvailability.availableRooms < requestedRooms
                );
                const bookingUrl = `/book-now?roomTypeId=${room.id}&checkIn=${availabilityCheckIn}&checkOut=${availabilityCheckOut}&rooms=${requestedRooms}&adults=${adults}&ages=${childAgesParam}`;

                return (
                  <article className="room-card" key={room.id}>
                    <div className="room-card-image">
                      <img src={room.image} alt={`${room.name} at Urban Stay`} />
                    </div>
                    <div className="room-card-content">
                      <h2>{room.name}</h2>
                      <p className="room-card-meta">
                        <span className="room-card-person" aria-hidden="true">
                          <svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="3" /><path d="M6 20v-2a6 6 0 0 1 12 0v2" /></svg>
                        </span>
                        Max {room.maxOccupancy} <span>&middot;</span> {room.totalRooms} on
                      </p>
                      <p className="room-card-description">{room.description}</p>
                      <p className="room-card-wifi">
                        {room.amenities.map((amenity, index) => (
                          <span key={amenity}>{index > 0 ? " · " : ""}{amenity}</span>
                        ))}
                      </p>
                      <p className="room-card-price"><strong>&#8377;{room.priceForOne.toLocaleString("en-IN")}</strong> <span>/night</span></p>
                      <p className="room-card-availability">
                        {hasAvailabilityDates
                          ? availabilityError
                            ? "Availability unavailable"
                            : isSearching && availability === null
                              ? "Checking availability..."
                              : `${roomAvailability?.availableRooms ?? 0} Rooms Available`
                          : `${room.totalRooms} Rooms Total`}
                      </p>
                      <button
                        type="button"
                        className="room-card-button"
                        disabled={bookingDisabled}
                        onClick={() => {
                          setIsNavigatingToBooking(true);
                          window.location.assign(bookingUrl);
                        }}
                      >
                        {hasAvailabilityDates && isSearching
                          ? "Checking Availability..."
                          : bookingDisabled
                            ? "Unavailable"
                            : "Book Now"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="rooms-benefits" aria-label="Booking benefits">
            <span>Best Price Guaranteed</span>
            <span>Free Cancellation up to 24 hours</span>
            <span>No Hidden Charges</span>
          </div>
        </div>
      </section>

      <section className="rooms-amenities" aria-label="Hotel amenities">
        <div className="rooms-amenities-inner">
          <h2>Amenities</h2>
          <ul>
            <li>Free Wifi</li>
            <li>Air conditioning</li>
            <li>24-hour front desk</li>
            <li>Hot water</li>
            <li>Parking</li>
            <li>Daily housekeeping</li>
          </ul>
        </div>
      </section>

      <section className="rooms-about" aria-label="About Urban Stay">
        <div className="rooms-about-inner">
          <h2>About Us</h2>
          <p>Urban Stay offers clean, comfortable rooms at honest prices. <a href="/">Read your hotel story here.</a></p>
        </div>
      </section>

      <section className="rooms-contact" aria-label="Contact and policies">
        <div className="rooms-contact-inner">
          <h2>Contact &amp; Policies</h2>
          <p>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z" /></svg>
            <a href={contact.phoneUrl}>{contact.phone}</a>
            <span> &middot; (Add address, email and map link)</span>
          </p>
          <p>Policies: <strong>Check-in</strong> from 1:00 PM. <strong>Check-out</strong> by 11:00 AM. <strong>Valid photo ID</strong> is required. <strong>Children under below 8 stay free</strong>. Extra guest charges apply per room.</p>
        </div>
      </section>
    </>
  );
}
