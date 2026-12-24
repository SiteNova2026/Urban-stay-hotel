"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import contact from "../../utils/json/contact.json";

const navigationSections = [
  { label: "About", id: "about" },
  { label: "Rooms", id: "rooms" },
  { label: "Facilities", id: "facilities" },
  { label: "Gallery", id: "gallery" },
  { label: "Contact", id: "contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState("home");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];

        if (visibleSection) setActiveSection(visibleSection.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    ["home", ...navigationSections.map(({ id }) => id)].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, [pathname]);

  const sectionHref = (id: string) => pathname === "/" ? `#${id}` : `/#${id}`;

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="header-inner utility-inner">
          <p className="address">{contact.address}</p>
          <div className="contact-links">
            <a href={contact.phoneUrl}>{contact.phone}</a>
            <a href={contact.whatsappUrl}>WhatsApp</a>
            <span>{contact.support}</span>
          </div>
        </div>
      </div>

      <div className="navigation-bar">
        <div className="header-inner navigation-inner">
          <a className="brand" href="/" aria-label="Urban Stay home">
            <img src="/images/logo.jpg" alt="Urban Stay" />
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            Menu
          </button>
          <nav
            className={`site-nav${isMenuOpen ? " is-open" : ""}`}
            id="primary-navigation"
            aria-label="Main navigation"
          >
            <ul className="nav-links">
              <li>
                <a
                  href="/"
                  aria-current={pathname === "/" && activeSection === "home" ? "page" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                >Home</a>
              </li>
              {navigationSections.map(({ label, id }) => {
                const isActive = pathname === "/"
                  ? activeSection === id
                  : id === "rooms" && (
                    pathname.startsWith("/rooms")
                    || pathname === "/book-now"
                    || pathname.startsWith("/my-booking")
                  );

                return (
                  <li key={id}>
                    <a
                      href={id === "rooms" ? "https://reservations.hotel-spider.com/03u6a0aa2bacc540" : sectionHref(id)}
                      aria-current={isActive ? (pathname === "/" ? "location" : "page") : undefined}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <a className="book-button brown-btn-glow" href="https://reservations.hotel-spider.com/03u6a0aa2bacc540">
            Book now
          </a>
        </div>
      </div>
    </header>
  );
}
