import '../styles/FaqSection.scss';

export default function FaqSection() {
  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-title">
      <div className="faq-inner">
        <p className="faq-kicker">
          <span></span> Questions <span></span>
        </p>
        <h2
          id="faq-title"
          className="fade-in-bottom"
          data-scroll-animate
          data-scroll-delay="120"
        >
          Frequently <em>Asked</em>
        </h2>
        <div
          className="faq-list fade-in-bottom"
          data-scroll-animate
          data-scroll-delay="120"
        >
          <details className="faq-item">
            <summary>
              What are the check-in and check-out times?
              <span className="faq-toggle" aria-hidden="true"></span>
            </summary>
            <p>
              Check-in starts at 2:00 PM and check-out is by 12:00 Noon. Early
              check-in and late check-out depend on availability and may incur
              an additional charge.
            </p>
          </details>
          <details
            className="faq-item fade-in-bottom"
            data-scroll-animate
            data-scroll-delay="120"
          >
            <summary>
              Is parking available at Urban Stay?
              <span className="faq-toggle" aria-hidden="true"></span>
            </summary>
            <p>
              On-site parking is available for guests, subject to availability.
              Please contact the front desk if you need assistance.
            </p>
          </details>
          <details
            className="faq-item fade-in-bottom"
            data-scroll-animate
            data-scroll-delay="120"
          >
            <summary>
              Is Wi-Fi complimentary for all guests?
              <span className="faq-toggle" aria-hidden="true"></span>
            </summary>
            <p>
              Yes. Complimentary Wi-Fi is available throughout the property.
            </p>
          </details>
          <details
            className="faq-item fade-in-bottom"
            data-scroll-animate
            data-scroll-delay="120"
          >
            <summary>
              What documents are required at check-in?
              <span className="faq-toggle" aria-hidden="true"></span>
            </summary>
            <p>
              All guests must present a valid government-issued photo ID.
              Foreign nationals must also provide a valid passport and visa.
            </p>
          </details>
          <details
            className="faq-item fade-in-bottom"
            data-scroll-animate
            data-scroll-delay="120"
          >
            <summary>
              Are external visitors allowed inside rooms?
              <span className="faq-toggle" aria-hidden="true"></span>
            </summary>
            <p>
              Only registered guests may stay in rooms. Visitors are permitted
              in designated areas and during approved visiting hours.
            </p>
          </details>
          <details
            className="faq-item fade-in-bottom"
            data-scroll-animate
            data-scroll-delay="120"
          >
            <summary>
              What is the cancellation policy?
              <span className="faq-toggle" aria-hidden="true"></span>
            </summary>
            <p>
              Cancellation and refund terms depend on the booking conditions
              agreed at reservation. Please check your booking confirmation or
              contact the hotel for details.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
