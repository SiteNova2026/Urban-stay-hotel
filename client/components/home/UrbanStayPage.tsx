"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bath,
  Bed,
  Bell,
  Car,
  CheckCircle2,
  Printer,
  ShieldCheck,
  Sparkles,
  Tv,
  Wifi,
  Wind,
  Zap,
} from "lucide-react";
import contact from "../../utils/json/contact.json";
import Header from "../layout/header";
import ScrollAnimations from "../layout/ScrollAnimations";

export default function UrbanStayPage() {
  const [year, setYear] = useState("");

  useEffect(() => {
    setYear(String(new Date().getFullYear()));

    const scrollToHash = (
      hash: string,
      behavior: ScrollBehavior = "smooth",
    ) => {
      if (!hash) {
        window.scrollTo({ top: 0, behavior });
        return;
      }

      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;

      const header = document.querySelector<HTMLElement>(".site-header");
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const targetTop =
        target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
      window.scrollTo({ top: Math.max(0, targetTop), behavior });
    };

    const handleHashLink = (event: MouseEvent) => {
      const link = event.currentTarget as HTMLAnchorElement;
      const target = document.getElementById(
        decodeURIComponent(link.hash.slice(1)),
      );
      if (!target) return;

      event.preventDefault();
      if (window.location.hash !== link.hash)
        window.history.pushState(null, "", link.hash);

      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
        ? "auto"
        : "smooth";
      scrollToHash(link.hash, behavior);
    };

    const hashLinks =
      document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]');
    hashLinks.forEach((link) => link.addEventListener("click", handleHashLink));

    const handlePopState = () => scrollToHash(window.location.hash);
    const handleLoad = () => {
      if (window.location.hash) scrollToHash(window.location.hash, "auto");
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("load", handleLoad);

    return () => {
      hashLinks.forEach((link) =>
        link.removeEventListener("click", handleHashLink),
      );
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("load", handleLoad);
    };
  }, []);

  return (
    <>
      <ScrollAnimations />
      <Header />
      <main>
        <section
          className="entrance"
          id="home"
          aria-labelledby="entrance-title"
        >
          <div className="entrance-inner">
            <div className="entrance-copy">
              <p
                className="entrance-kicker fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
                <span></span> Residential hotel{" "}
                <span className="kicker-dot">&middot;</span> Madurai{" "}
                <span></span>
              </p>
              <h1
                id="entrance-title"
                className="fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="240"
              >
                Urban
                <br />
                <em>Stay</em>
              </h1>
              <p
                className="entrance-tagline fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="340"
              >
                Stay Smart. Stay Comfortable. Stay Urban.
              </p>
              <p
                className="entrance-description fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="440"
              >
                Experience comfortable, secure, and affordable accommodation in
                the heart of Madurai - where the spirit of the city meets the
                warmth of home.
              </p>
              <div className="entrance-actions-wrapper">
                <div className="entrance-actions">
                  <a
                    className="primary-action fade-in-bottom"
                    data-scroll-animate
                    data-scroll-delay="540"
                    href="#contact"
                  >
                    Book your stay
                  </a>
                  <a
                    className="secondary-action fade-in-bottom"
                    data-scroll-animate
                    data-scroll-delay="620"
                    href="#rooms"
                  >
                    Explore rooms
                  </a>
                </div>
              </div>
            </div>
            <div
              className="availability fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="700"
              aria-label="Room availability details"
            >
              <div className="availability-item">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <line x1="16" x2="16" y1="2" y2="6" />
                  <line x1="8" x2="8" y1="2" y2="6" />
                  <line x1="3" x2="21" y1="10" y2="10" />
                </svg>
                <p>
                  <span>Check-in</span>
                  <strong>1:00 PM</strong>
                </p>
              </div>
              <div className="availability-item">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <line x1="16" x2="16" y1="2" y2="6" />
                  <line x1="8" x2="8" y1="2" y2="6" />
                  <line x1="3" x2="21" y1="10" y2="10" />
                  <path d="M8 14h4M8 18h8" />
                </svg>
                <p>
                  <span>Check-out</span>
                  <strong>11:00 AM</strong>
                </p>
              </div>
              <div className="availability-item">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" />
                  <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" />
                  <path d="M2 16h20" />
                </svg>
                <p>
                  <span>Rooms</span>
                  <strong>27 Available</strong>
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="our-story" id="about" aria-labelledby="story-title">
          <div className="story-layout">
            <div
              className="story-photos fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              <img
                className="story-main-photo"
                src="/images/urban_hotel.jpeg"
                alt="The Urban Stay reception and welcoming entrance"
              />
              <img
                className="story-inset-photo"
                src="/images/rooms.jpg"
                alt="A bright hallway leading to guest rooms"
              />
            </div>
            <div
              className="story-content fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              <p className="story-kicker">
                <span></span> Our story
              </p>
              <h2 id="story-title">
                Where Madurai&apos;s
                <br />
                <em>Soul Meets</em>
                <br />
                Your Comfort
              </h2>
              <span className="story-rule" aria-hidden="true"></span>
              <p>
                Urban Stay was born from a simple belief that everyone deserves
                a place that feels like home, no matter how far they&apos;ve
                traveled. Nestled in the heart of Madurai, steps from the
                city&apos;s most beloved landmarks, we offer more than just a
                room.
              </p>
              <p>
                Whether you&apos;re a family visiting the Meenakshi Amman
                Temple, a professional on an extended corporate assignment, or a
                traveler seeking a clean, safe base Urban Stay greets you with
                the warmth of South Indian hospitality and the reliability of
                modern living.
              </p>
              <ul className="story-features">
                <li>Family stays</li>
                <li>Corporate stays</li>
                <li>Long-term stays</li>
                <li>Safe &amp; secure</li>
              </ul>
              <dl className="story-stats">
                <div>
                  <dt>27</dt>
                  <dd>Rooms</dd>
                </div>
                <div>
                  <dt>3</dt>
                  <dd>Floors</dd>
                </div>
                <div>
                  <dt>24 / 7</dt>
                  <dd>Front desk</dd>
                </div>
                <div>
                  <dt>100%</dt>
                  <dd>CCTV coverage</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section
          className="rooms-section"
          id="rooms"
          aria-labelledby="rooms-title"
        >
          <div className="rooms-inner">
            <div
              className="rooms-heading fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              <div>
                <p className="rooms-kicker">
                  <span></span> Accommodations
                </p>
                <h2 id="rooms-title">
                  Rooms Crafted
                  <br />
                  <em>for Every Stay</em>
                </h2>
              </div>
              <p className="rooms-intro">
                27 rooms across three floors each one clean, secure, and
                designed to feel like a home away from home.
              </p>
            </div>

            <article
              className="room-feature fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              <div className="room-image-wrap">
                <img
                  className="room-photo"
                  src="/images/bed-5.jpg"
                  alt="Deluxe room with white linens, warm orange accents, and a swan towel arrangement"
                />
              </div>
              <div className="room-details">
                <p className="room-meta">
                  2 rooms <span>&middot;</span> Ground floor
                </p>
                <h3>Deluxe Room</h3>
                <span className="room-rule" aria-hidden="true"></span>
                <p className="room-description">
                  Our Deluxe Rooms offer a generously proportioned sanctuary
                  ideal for guests seeking a premium residential experience
                  without compromise. Thoughtfully appointed with quality
                  furnishings, these rooms set the benchmark for comfort at
                  Urban Stay.
                </p>
                <ul className="room-amenities">
                  <li>Air-conditioned</li>
                  <li>King-size bed</li>
                  <li>LED TV with cable</li>
                  <li>Modern en-suite bathroom</li>
                  <li>Free Wi-Fi</li>
                  <li>Daily housekeeping</li>
                </ul>
                <div className="room-booking-row">
                  <p className="room-note">
                    Government-issued photo ID mandatory at check-in.
                  </p>
                  <Link className="room-reserve-button" href="https://reservations.hotel-spider.com/03u6a0aa2bacc540">
                    <span>Reserve room</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
            </article>

            <article
              className="room-feature room-feature-reverse fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              <div className="room-details">
                <p className="room-meta">
                  18 rooms <span>&middot;</span> All floors
                </p>
                <h3>Double Bed Room</h3>
                <span className="room-rule" aria-hidden="true"></span>
                <p className="room-description">
                  The most popular choice among families and business travelers
                  alike. Our Double Bed Rooms balance generous space with warm
                  aesthetics - a consistent, reliable retreat after a day
                  exploring Madurai or closing a deal.
                </p>
                <ul className="room-amenities">
                  <li>Air-conditioned</li>
                  <li>Double bed</li>
                  <li>LED TV with cable</li>
                  <li>Hot &amp; cold water</li>
                  <li>Free Wi-Fi</li>
                  <li>Power backup</li>
                </ul>
                <div className="room-booking-row">
                  <p className="room-note">
                    Only registered guests permitted to stay in the room.
                  </p>
                  <Link className="room-reserve-button" href="https://reservations.hotel-spider.com/03u6a0aa2bacc540">
                    <span>Reserve room</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
              <div className="room-image-wrap">
                <img
                  className="room-photo"
                  src="/images/bed-4.jpg"
                  alt="Double bed room with two beds, white linens, and orange runners"
                />
              </div>
            </article>

            <article
              className="room-feature fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              <div className="room-image-wrap">
                <img
                  className="room-photo"
                  src="/images/bed-2.jpg"
                  alt="Single bed room with orange runner and a folded towel arrangement"
                />
              </div>
              <div className="room-details">
                <p className="room-meta">
                  5 rooms <span>&middot;</span> All floors
                </p>
                <h3>Single Bed Room</h3>
                <span className="room-rule" aria-hidden="true"></span>
                <p className="room-description">
                  Purpose-built for solo travelers and short-stay professionals.
                  The Single Bed Room is efficient, clean, and complete - every
                  essential thoughtfully placed. Comfort doesn&apos;t require
                  excess.
                </p>
                <ul className="room-amenities">
                  <li>Air-conditioned</li>
                  <li>Single bed</li>
                  <li>LED TV with cable</li>
                  <li>Attached bathroom</li>
                  <li>Free Wi-Fi</li>
                  <li>Comfortable mattress</li>
                </ul>
                <div className="room-booking-row">
                  <p className="room-note">
                    Full payment or advance required at check-in.
                  </p>
                  <Link className="room-reserve-button" href="https://reservations.hotel-spider.com/03u6a0aa2bacc540">
                    <span>Reserve room</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
            </article>

            <article
              className="room-feature room-feature-reverse fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              <div className="room-details">
                <p className="room-meta">
                  2 rooms <span>&middot;</span> Upper floors
                </p>
                <h3>Suite Bed Room</h3>
                <span className="room-rule" aria-hidden="true"></span>
                <p className="room-description">
                  Urban Stay&apos;s finest offering. The Suite Bed Room provides
                  expansive living with an elevated sense of space and privacy -
                  ideal for extended corporate stays, special occasions, or
                  simply when you deserve more.
                </p>
                <ul className="room-amenities">
                  <li>Air-conditioned</li>
                  <li>King bed</li>
                  <li>LED TV with cable</li>
                  <li>Premium bathroom</li>
                  <li>Free Wi-Fi</li>
                  <li>Enhanced room service</li>
                </ul>
                <div className="room-booking-row">
                  <p className="room-note">
                    Early check-in &amp; late check-out subject to availability.
                  </p>
                  <Link className="room-reserve-button" href="https://reservations.hotel-spider.com/03u6a0aa2bacc540">
                    <span>Reserve room</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
              <div className="room-image-wrap">
                <img
                  className="room-photo"
                  src="/images/bed-5.jpg"
                  alt="Suite room with a king bed, warm orange runner, and towel swan"
                />
              </div>
            </article>
          </div>
        </section>

        <section className="promise-section" aria-labelledby="promise-title">
          <div className="promise-inner">
            <p className="promise-kicker">
              <span></span> Our promise <span></span>
            </p>
            <h2 id="promise-title">
              Why Choose <em>Urban Stay?</em>
            </h2>
            <div className="promise-grid">
              <article
                className="promise-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
                <h3>01</h3>
                <h4>Prime Location in Madurai</h4>
                <span aria-hidden="true"></span>
                <p>
                  Situated in central Madurai, near the city&apos;s major
                  landmarks, hospitals, business centers, and transport hubs,
                  Urban Stay places you at the center of everything.
                </p>
              </article>
              <article
                className="promise-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
                <h3>02</h3>
                <h4>Affordable Tariff</h4>
                <span aria-hidden="true"></span>
                <p>
                  Premium comfort should not carry a premium price. Urban Stay
                  delivers well-furnished, air-conditioned rooms at rates that
                  respect your budget - whether you&apos;re here for a night, a
                  week, or a month.
                </p>
              </article>
              <article
                className="promise-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
                <h3>03</h3>
                <h4>Safe &amp; Secure Environment</h4>
                <span aria-hidden="true"></span>
                <p>
                  Rest easy. Every corner of Urban Stay is monitored by 24-hour
                  CCTV surveillance. A dedicated front desk team, secure entry,
                  and registered-guest-only access ensure your safety is never
                  in question.
                </p>
              </article>
              <article
                className="promise-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
                <h3>04</h3>
                <h4>Spotlessly Clean Rooms</h4>
                <span aria-hidden="true"></span>
                <p>
                  Cleanliness is our standard, not our exception. Daily
                  housekeeping, modern bathrooms with hot and cold water, and a
                  strict hygiene policy mean your room is always pristine and
                  ready.
                </p>
              </article>
              <article
                className="promise-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
                <h3>05</h3>
                <h4>Family-Friendly Hospitality</h4>
                <span aria-hidden="true"></span>
                <p>
                  Urban Stay was built with families in mind. Spacious rooms, a
                  quiet and respectful environment, and a team trained to
                  anticipate the needs of families make every stay smooth and
                  reassuring.
                </p>
              </article>
              <article
                className="promise-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
                <h3>06</h3>
                <h4>Business-Ready Stays</h4>
                <span aria-hidden="true"></span>
                <p>
                  Fast Wi-Fi, power backup, printing and scanning facilities,
                  and a prime business-district location make Urban Stay the
                  professional traveler&apos;s natural choice in Madurai. Work,
                  rest, and repeat.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section
          className="facilities-section"
          id="facilities"
          aria-labelledby="facilities-title"
        >
          <div className="facilities-inner">
            <div className="facilities-heading">
              <div>
                <p className="facilities-kicker">
                  <span></span> Amenities
                </p>
                <h2 id="facilities-title">
                  A Complete
                  <br />
                  <em>Living Experience</em>
                </h2>
              </div>
              <p className="facilities-intro">
                Every facility at Urban Stay is thoughtfully considered - not as
                an afterthought, but as part of how we believe a residential
                hotel should function.
              </p>
            </div>
            <div className="facilities-panel">
              <div className="facilities-panel-heading">
                <span>Urban Stay - Facilities Plan</span>
                <span>MDU - 625016</span>
              </div>
              <ul className="facilities-list">
                {[
                  { title: "Air-Conditioned Rooms", detail: "All 27 rooms", Icon: Wind },
                  { title: "Free High-Speed Wi-Fi", detail: "Entire property", Icon: Wifi },
                  { title: "CCTV Surveillance", detail: "24-hour monitoring", Icon: ShieldCheck },
                  { title: "Daily Housekeeping", detail: "Every morning", Icon: Sparkles },
                  { title: "Modern Bathrooms", detail: "Hot & cold water", Icon: Bath },
                  { title: "LED TV", detail: "Cable connection", Icon: Tv },
                  { title: "Power Backup", detail: "Uninterrupted", Icon: Zap },
                  { title: "Ample Parking", detail: "On-site", Icon: Car },
                  { title: "24-Hour Front Desk", detail: "Always staffed", Icon: Bell },
                  { title: "Comfortable Bedding", detail: "Quality mattresses", Icon: Bed },
                  { title: "Laundry Service", detail: "On request", Icon: CheckCircle2 },
                  { title: "Printer & Scanner", detail: "Business facility", Icon: Printer },
                ].map(({ title, detail, Icon }) => (
                  <li key={title} className="fade-in-bottom"
                    data-scroll-animate
                    data-scroll-delay="120">
                    <Icon className="facility-icon" aria-hidden="true" />
                    <span>
                      <strong>{title}</strong>
                      <small>{detail}</small>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="facilities-panel-footer">
                All facilities subject to availability <span>&middot;</span>{" "}
                Additional services on request
              </p>
            </div>
          </div>
        </section>

        <section
          className="guidelines-section"
          aria-labelledby="guidelines-title"
        >
          <div className="guidelines-inner">
            <p className="guidelines-kicker">
              <span></span> Guest charter <span></span>
            </p>
            <h2 id="guidelines-title">
              Guest <em>Guidelines</em>
            </h2>
            <p className="guidelines-intro">
              Our guidelines exist to ensure every guest - including you -
              enjoys a comfortable, safe, and respectful stay.
            </p>
            <div className="guidelines-grid">
              {[
                [
                  "guideline-timing",
                  "Timing",
                  "Check-In & Check-Out",
                  "Check-in from 2:00 PM. Check-out by 12:00 Noon. Early check-in and late check-out are subject to availability and may incur additional charges.",
                ],
                [
                  "guideline-identity",
                  "Identity",
                  "Valid ID Proof",
                  "All guests must present a valid government-issued photo ID at check-in. Foreign nationals must provide a valid passport and visa.",
                ],
                [
                  "guideline-access",
                  "Access",
                  "Guest Registration",
                  "Only registered guests are permitted to stay in the room. Visitors are allowed only in designated areas and during permitted hours.",
                ],
                [
                  "guideline-billing",
                  "Billing",
                  "Payment Policy",
                  "Full payment or advance payment is required at check-in. All additional charges incurred during the stay must be settled before check-out.",
                ],
                [
                  "guideline-conduct",
                  "Conduct",
                  "No Smoking Policy",
                  "Smoking inside rooms and all indoor areas is strictly prohibited. The hotel maintains a clean, smoke-free environment throughout the property.",
                ],
                [
                  "guideline-booking",
                  "Booking",
                  "Cancellation & Refund",
                  "Cancellation and refund policies are subject to the booking terms agreed at the time of reservation. Please confirm cancellation terms at booking.",
                ],
              ].map(([id, label, title, copy]) => (
                <article className="guideline-item fade-in-bottom"
                  data-scroll-animate
                  data-scroll-delay="120" id={id} key={id}>
                  <p className="guideline-label">{label}</p>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
            <p className="guidelines-note">
              By checking into Urban Stay, the guest agrees to abide by all
              Terms &amp; Conditions of the hotel.
            </p>
          </div>
        </section>

        <section
          className="gallery-section"
          id="gallery"
          aria-labelledby="gallery-title"
        >
          <div className="gallery-inner">
            <div className="gallery-heading">
              <div>
                <p className="gallery-kickerfade-in-bottom"
                  data-scroll-animate
                  data-scroll-delay="120">
                  <span></span> Visual story
                </p>
                <h2 id="gallery-title fade-in-bottom"
                  data-scroll-animate
                  data-scroll-delay="120">
                  A Glimpse
                  <br />
                  <em className="fade-in-bottom"
                    data-scroll-animate
                    data-scroll-delay="120">Inside Urban Stay</em>
                </h2>
              </div>
              <p className="fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120">
                Every space is designed with purpose. Every detail considered.
                Add your own images to bring this gallery to life.
              </p>
            </div>
            <div className="gallery-grid">
              <img
                className="gallery-photo gallery-dining"
                src="/images/dinning.jpg"
                alt="Bright Urban Stay dining room with tables and chairs"
              />
              <img
                className="gallery-photo gallery-corridor"
                src="/images/rooms.jpg"
                alt="Clean guest room corridor"
              />
              <img
                className="gallery-photo gallery-lounge"
                src="/images/dinning-2.jpg"
                alt="Guest dining area set for a meal"
              />
              <img
                className="gallery-photo gallery-lift"
                src="/images/lift.jpg"
                alt="Hotel elevator lobby"
              />
              <img
                className="gallery-photo gallery-cafe"
                src="/images/dinning-2.jpg"
                alt="Dining tables in the hotel restaurant"
              />
              <img
                className="gallery-photo gallery-room-tall"
                src="/images/room-1.jpg"
                alt="Guest room with a colorful bed and window"
              />
              <img
                className="gallery-photo gallery-room-detail"
                src="/images/bed-5.jpg"
                alt="Deluxe bed with warm orange accents"
              />
              <img
                className="gallery-photo gallery-bathroom"
                src="/images/bathroom.jpg"
                alt="Clean modern guest bathroom"
              />
              <img
                className="gallery-photo gallery-bed-detail"
                src="/images/bed-3.jpg"
                alt="Fresh white bedding with colorful accents"
              />
              <img
                className="gallery-photo gallery-towel-detail"
                src="/images/bed-1.jpg"
                alt="Decorative towel arrangement on an orange bed runner"
              />
            </div>
            <p className="gallery-note">Images to be added by the hotel team</p>
          </div>
        </section>

        <section className="faq-section" id="faq" aria-labelledby="faq-title">
          <div className="faq-inner">
            <p className="faq-kicker">
              <span></span> Questions <span></span>
            </p>
            <h2 id="faq-title" className="fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120">
              Frequently <em>Asked</em>
            </h2>
            <div className="faq-list fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120">
              <details className="faq-item">
                <summary>
                  What are the check-in and check-out times?
                  <span className="faq-toggle" aria-hidden="true"></span>
                </summary>
                <p>
                  Check-in starts at 2:00 PM and check-out is by 12:00 Noon.
                  Early check-in and late check-out depend on availability and
                  may incur an additional charge.
                </p>
              </details>
              <details className="faq-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120">
                <summary>
                  Is parking available at Urban Stay?
                  <span className="faq-toggle" aria-hidden="true"></span>
                </summary>
                <p>
                  On-site parking is available for guests, subject to
                  availability. Please contact the front desk if you need
                  assistance.
                </p>
              </details>
              <details className="faq-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120">
                <summary>
                  Is Wi-Fi complimentary for all guests?
                  <span className="faq-toggle" aria-hidden="true"></span>
                </summary>
                <p>
                  Yes. Complimentary Wi-Fi is available throughout the property.
                </p>
              </details>
              <details className="faq-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120">
                <summary>
                  What documents are required at check-in?
                  <span className="faq-toggle" aria-hidden="true"></span>
                </summary>
                <p>
                  All guests must present a valid government-issued photo ID.
                  Foreign nationals must also provide a valid passport and visa.
                </p>
              </details>
              <details className="faq-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120">
                <summary>
                  Are external visitors allowed inside rooms?
                  <span className="faq-toggle" aria-hidden="true"></span>
                </summary>
                <p>
                  Only registered guests may stay in rooms. Visitors are
                  permitted in designated areas and during approved visiting
                  hours.
                </p>
              </details>
              <details className="faq-item fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120">
                <summary>
                  What is the cancellation policy?
                  <span className="faq-toggle" aria-hidden="true"></span>
                </summary>
                <p>
                  Cancellation and refund terms depend on the booking conditions
                  agreed at reservation. Please check your booking confirmation
                  or contact the hotel for details.
                </p>
              </details>
            </div>
          </div>
        </section>

        <section
          className="contact-section"
          id="contact"
          aria-labelledby="contact-title"
        >
          <div className="contact-map">
            <iframe
              title="Map showing Urban Stay in Madurai"
              src={contact.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
            <div className="map-card">
              <h3>Find Us in Madurai</h3>
              <p>{contact.address}</p>
              <a href={contact.directionsUrl} target="_blank" rel="noreferrer">
                Get directions <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
          <div className="contact-content">
            <div className="contact-details">
              <p className="contact-kicker">
                <span></span> Get in touch
              </p>
              <h2 id="contact-title">
                Reserve Your
                <br />
                <em>Room Today</em>
              </h2>
              <dl className="contact-list">
                <div className="contact-row">
                  <dt className="contact-icon" aria-hidden="true">
                    <svg width="16px" height="16px" viewBox="0 0 91 91">
                      <g>
                        <path d="M66.9,41.8c0-11.3-9.1-20.4-20.4-20.4c-11.3,0-20.4,9.1-20.4,20.4c0,11.3,20.4,32.4,20.4,32.4S66.9,53.1,66.9,41.8z M37,41.4c0-5.2,4.3-9.5,9.5-9.5c5.2,0,9.5,4.2,9.5,9.5c0,5.2-4.2,9.5-9.5,9.5C41.3,50.9,37,46.6,37,41.4z" />
                      </g>
                    </svg>
                  </dt>
                  <dd>
                    <span>Address</span>
                    <p>{contact.address}</p>
                  </dd>
                </div>
                <div className="contact-row">
                  <dt className="contact-icon" aria-hidden="true">
                    <svg
                      width="16px"
                      height="16px"
                      viewBox="0 0 477.156 477.156"
                    >
                      <g>
                        <path d="M475.009,380.316l-2.375-7.156c-5.625-16.719-24.062-34.156-41-38.75l-62.688-17.125c-17-4.625-41.25,1.594-53.688,14.031l-22.688,22.688c-82.453-22.28-147.109-86.938-169.359-169.375L145.9,161.94c12.438-12.438,18.656-36.656,14.031-53.656l-17.094-62.719c-4.625-16.969-22.094-35.406-38.781-40.969L96.9,2.19c-16.719-5.563-40.563,0.063-53,12.5L9.962,48.659C3.899,54.69,0.024,71.94,0.024,72.003c-1.187,107.75,41.063,211.562,117.281,287.781c76.031,76.031,179.454,118.219,286.891,117.313c0.562,0,18.312-3.813,24.375-9.845l33.938-33.938C474.946,420.878,480.571,397.035,475.009,380.316z" />
                      </g>
                    </svg>
                  </dt>
                  <dd>
                    <span>Phone</span>
                    <a href={contact.phoneUrl}>{contact.phone}</a>
                  </dd>
                </div>
                <div className="contact-row">
                  <dt className="contact-icon whatsapp-icon" aria-hidden="true">
                    <svg
                      className="whatsapp-svg"
                      width="20px"
                      height="20px"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
                    </svg>
                  </dt>
                  <dd>
                    <span>WhatsApp</span>
                    <a className="whatsapp-link" href={contact.whatsappUrl}>
                      {contact.whatsapp}
                    </a>
                  </dd>
                </div>
                <div className="contact-row">
                  <dt className="contact-icon" aria-hidden="true">
                    <svg width="16px" height="16px" viewBox="0 0 510 510">
                      <g>
                        <path d="M255,0C114.75,0,0,114.75,0,255s114.75,255,255,255s255-114.75,255-255S395.25,0,255,0z M255,459c-112.2,0-204-91.8-204-204S142.8,51,255,51s204,91.8,204,204S367.2,459,255,459z" />
                        <polygon points="267.75,127.5 229.5,127.5 229.5,280.5 362.1,362.1 382.5,328.95 267.75,260.1" />
                      </g>
                    </svg>
                  </dt>
                  <dd>
                    <span>Availability</span>
                    <p>{contact.availability}</p>
                  </dd>
                </div>
              </dl>
              <a className="whatsapp-button" href={contact.whatsappUrl}>
                Reserve via WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <div className="footer-bg">
        <section className="final-cta" aria-labelledby="final-cta-title">
          <p className="final-cta-kicker">
            <span></span> Urban Stay <span className="cta-dot">&middot;</span>{" "}
            Madurai <span></span>
          </p>
          <h2 id="final-cta-title">
            Your comfortable stay <em>in Madurai</em>
            <br />
            begins at Urban Stay.
          </h2>
          <p className="final-cta-copy">
            27 rooms. Three floors. One address in the heart of the city. Walk
            in, check in, and let Madurai welcome you.
          </p>
          <div className="final-cta-actions">
            <a href="#contact">Reserve your room</a>
            <a href={contact.phoneUrl}>Call us directly</a>
          </div>
        </section>
        <footer className="site-footer">
          <div className="footer-main">
            <div className="footer-brand">
              <a href="#home" aria-label="Urban Stay home">
                <img src="/images/logo.jpg" alt="Urban Stay" />
              </a>
              <p>
                A residential hotel in the heart of Madurai - combining South
                Indian warmth with modern comfort.
              </p>
              <a
                className="footer-whatsapp"
                href={contact.whatsappUrl}
                aria-label="Contact Urban Stay on WhatsApp"
              >
                <svg
                  className="whatsapp-svg"
                  width="20px"
                  height="20px"
                  viewBox="0 0 24 24"
                >
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
                </svg>
              </a>
            </div>
            <nav className="footer-column" aria-label="Quick links">
              <h2>Quick links</h2>
              <a href="#home">Home</a>
              <a href="#about">About</a>
              <a href="#rooms">Rooms</a>
              <a href="#facilities">Facilities</a>
              <a href="#gallery">Gallery</a>
              <a href="#contact">Contact</a>
            </nav>
            <nav className="footer-column" aria-label="Guest guidelines">
              <h2>Guest guidelines</h2>
              <a href="#guideline-timing">Check-in &amp; Check-out</a>
              <a href="#guideline-access">Guest Registration</a>
              <a href="#guideline-billing">Payment Policy</a>
              <a href="#guideline-conduct">Smoking Policy</a>
              <a href="#guideline-booking">Cancellation Policy</a>
            </nav>
            <div className="footer-column footer-contact">
              <h2>Contact</h2>
              <p>{contact.address}</p>
              <a href={contact.phoneUrl}>{contact.phone}</a>
              <p>{contact.support}</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>
              &copy; <time id="current-year">{year}</time> Urban Stay
              Residential Hotel. All rights reserved.
            </p>
            <p>Madurai, Tamil Nadu, India</p>
          </div>
        </footer>
      </div>
    </>
  );
}
