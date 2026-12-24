"use client";

import { useEffect, useState } from "react";
import contact from "../../utils/json/contact.json";
import Header from "../layout/header";
import ScrollAnimations from "../layout/ScrollAnimations";
import OurStory from "@/app/component/OurStory";
import RoomSection from "@/app/component/RoomSection";
import PromiseSection from "@/app/component/PromiseSection";
import FacilitiesSection from "@/app/component/FacilitiesSection";
import GuidelinesSection from "@/app/component/GuidelinesSection";
import FaqSection from "@/app/component/FaqSection";
import ContactSection from "@/app/component/ContactSection";
import Entrance from "@/app/component/EntranceSection";
import EntranceSection from "@/app/component/EntranceSection";
import GallerySection from "@/app/component/GallerySection";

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
        <EntranceSection/>
        <OurStory/>
        <RoomSection/>
        <PromiseSection/>
        <FacilitiesSection/>
        <GuidelinesSection/>
        <GallerySection/>
        <FaqSection/>
        <ContactSection/>        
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
            <a href="https://reservations.hotel-spider.com/03u6a0aa2bacc540" className="brown-btn-glow">Reserve your room</a>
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
