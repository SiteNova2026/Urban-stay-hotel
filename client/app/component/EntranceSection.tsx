import '../styles/entranceSection.scss';
export default function EntranceSection() {
  return (
    <section className="entrance" id="home" aria-labelledby="entrance-title">
      <div className="entrance-inner">
        <div className="entrance-copy">
          <p
            className="entrance-kicker fade-in-bottom"
            data-scroll-animate
            data-scroll-delay="120"
          >
            <span></span> Residential hotel{" "}
            <span className="kicker-dot">&middot;</span> Madurai <span></span>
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
            Experience comfortable, secure, and affordable accommodation in the
            heart of Madurai - where the spirit of the city meets the warmth of
            home.
          </p>
          <div className="entrance-actions-wrapper">
            <div className="entrance-actions">
              <a
                className="primary-action fade-in-bottom brown-btn-glow"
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
  );
}
