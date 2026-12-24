import '../styles/guideline.scss';
export default function GuidelinesSection() {
  return (
    <section className="guidelines-section" aria-labelledby="guidelines-title">
      <div className="guidelines-inner">
        <p className="guidelines-kicker">
          <span></span> Guest charter <span></span>
        </p>
        <h2 id="guidelines-title">
          Guest <em>Guidelines</em>
        </h2>
        <p className="guidelines-intro">
          Our guidelines exist to ensure every guest - including you - enjoys a
          comfortable, safe, and respectful stay.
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
            <article
              className="guideline-item fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
              id={id}
              key={id}
            >
              <p className="guideline-label">{label}</p>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
        <p className="guidelines-note">
          By checking into Urban Stay, the guest agrees to abide by all Terms
          &amp; Conditions of the hotel.
        </p>
      </div>
    </section>
  );
}
