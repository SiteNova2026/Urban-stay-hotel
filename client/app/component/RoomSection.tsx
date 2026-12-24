import { useState } from "react";
import '../styles/roomSection.scss';
const tabs = [
  ["all", "All rooms"],
  ["deluxe", "Deluxe"],
  ["double", "Double bed"],
  ["single", "Single bed"],
  ["suite", "Suite"],
];

const rooms = [
  {
    id: "deluxe",
    name: "Deluxe Room",
    count: "2 rooms",
    floor: "Ground floor",
    image: "/images/bed-5.jpg",
    alt: "Deluxe room with white linens, warm orange accents, and a swan towel arrangement",
    description:
      "Our Deluxe Rooms offer a generously proportioned sanctuary ideal for guests seeking a premium residential experience without compromise. Thoughtfully appointed with quality furnishings, these rooms set the benchmark for comfort at Urban Stay.",
    amenities: ["Air-conditioned", "King-size bed", "LED TV with cable", "Modern en-suite bathroom", "Free Wi-Fi", "Daily housekeeping"],
    note: "Government-issued photo ID mandatory at check-in.",
  },
  {
    id: "double",
    name: "Double Bed Room",
    count: "18 rooms",
    floor: "All floors",
    image: "/images/bed-4.jpg",
    alt: "Double bed room with two beds, white linens, and orange runners",
    description:
      "The most popular choice among families and business travelers alike. Our Double Bed Rooms balance generous space with warm aesthetics - a consistent, reliable retreat after a day exploring Madurai or closing a deal.",
    amenities: ["Air-conditioned", "Double bed", "LED TV with cable", "Hot & cold water", "Free Wi-Fi", "Power backup"],
    note: "Only registered guests permitted to stay in the room.",
  },
  {
    id: "single",
    name: "Single Bed Room",
    count: "5 rooms",
    floor: "All floors",
    image: "/images/bed-2.jpg",
    alt: "Single bed room with orange runner and a folded towel arrangement",
    description:
      "Purpose-built for solo travelers and short-stay professionals. The Single Bed Room is efficient, clean, and complete - every essential thoughtfully placed. Comfort doesn't require excess.",
    amenities: ["Air-conditioned", "Single bed", "LED TV with cable", "Attached bathroom", "Free Wi-Fi", "Comfortable mattress"],
    note: "Full payment or advance required at check-in.",
  },
  {
    id: "suite",
    name: "Suite Bed Room",
    count: "2 rooms",
    floor: "Upper floors",
    image: "/images/bed-5.jpg",
    alt: "Suite room with a king bed, warm orange runner, and towel swan",
    description:
      "Urban Stay's finest offering. The Suite Bed Room provides expansive living with an elevated sense of space and privacy - ideal for extended corporate stays, special occasions, or simply when you deserve more.",
    amenities: ["Air-conditioned", "Double bed", "LED TV with cable", "Hot & cold water", "Free Wi-Fi", "Power backup"],
    note: "Early check-in & late check-out subject to availability.",
  },
];

const BOOKING_URL = "https://reservations.hotel-spider.com/03u6a0aa2bacc540";

export default function RoomSection() {
  const [filter, setFilter] = useState("all");

  return (
    <section className="rooms-section" id="rooms" aria-labelledby="rooms-title">
      <div className="rooms-inner">
        <div className="rooms-heading fade-in-bottom" data-scroll-animate data-scroll-delay="120">
          <div>
            <p className="rooms-kicker">
              <span></span> Accommodations
            </p>
            <h2 id="rooms-title">
              Rooms Crafted&nbsp;
              <em>for Every Stay</em>
            </h2>
          </div>
          <p className="rooms-intro">
            27 rooms across three floors each one clean, secure, and designed to
            feel like a home away from home.
          </p>
        </div>

        <div className="room-tabs" role="group" aria-label="Filter rooms">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>

        {rooms.map((room, index) => {
          const reverse = index % 2 === 1;
          const photo = (
            <div className="room-image-wrap">
              <img className="room-photo" src={room.image} alt={room.alt} />
            </div>
          );

          return (
            <article
              key={room.id}
              className={`room-feature${reverse ? " room-feature-reverse" : ""}`}
              hidden={filter !== "all" && filter !== room.id}
              data-scroll-animate
              data-scroll-delay="120"
            >
              {!reverse && photo}
              <div className="room-details">
                <p className="room-meta">
                  {room.count} <span>&middot;</span> {room.floor}
                </p>
                <h3>{room.name}</h3>
                <span className="room-rule" aria-hidden="true"></span>
                <p className="room-description">{room.description}</p>
                <ul className="room-amenities">
                  {room.amenities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="room-booking-row">
                  <p className="room-note">{room.note}</p>
                  <a className="room-reserve-button" href={BOOKING_URL}>
                    <span>Reserve room</span>
                    <span aria-hidden="true">&rarr;</span>
                  </a>
                </div>
              </div>
              {reverse && photo}
            </article>
          );
        })}
      </div>
    </section>
  );
}