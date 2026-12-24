import { width } from "pdfkit/js/page";
import contact from "../../utils/json/contact.json";
import '../styles/ContactSection.scss';
export default function ContactSection() {
  return (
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
            Reserve Your&nbsp;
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
                <p style={{ width: '300px' }}>{contact.address}</p>
              </dd>
            </div>
            <div className="contact-row">
              <dt className="contact-icon" aria-hidden="true">
                <svg width="16px" height="16px" viewBox="0 0 477.156 477.156">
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
                <a className="whatsapp-link">{contact.whatsapp}</a>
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
          <a className="whatsapp-button brown-btn-glow">Reserve via WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
