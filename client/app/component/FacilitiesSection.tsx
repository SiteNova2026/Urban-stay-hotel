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
import "../styles/FacilitiesSection.scss";
export default function FacilitiesSection() {
  return (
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
              A Complete&nbsp;
              <em>Living Experience</em>
            </h2>
          </div>
          <p className="facilities-intro">
            Every facility at Urban Stay is thoughtfully considered - not as an
            afterthought, but as part of how we believe a residential hotel
            should function.
          </p>
        </div>
        <div className="facilities-panel">
          <div className="facilities-panel-heading">
            <span>Urban Stay - Facilities Plan</span>
            <span>MDU - 625016</span>
          </div>
          <ul className="facilities-list">
            {[
              {
                title: "Air-Conditioned Rooms",
                detail: "All 27 rooms",
                Icon: Wind,
              },
              {
                title: "Free High-Speed Wi-Fi",
                detail: "Entire property",
                Icon: Wifi,
              },
              {
                title: "CCTV Surveillance",
                detail: "24-hour monitoring",
                Icon: ShieldCheck,
              },
              {
                title: "Daily Housekeeping",
                detail: "Every morning",
                Icon: Sparkles,
              },
              {
                title: "Modern Bathrooms",
                detail: "Hot & cold water",
                Icon: Bath,
              },
              { title: "LED TV", detail: "Cable connection", Icon: Tv },
              { title: "Power Backup", detail: "Uninterrupted", Icon: Zap },
              { title: "Ample Parking", detail: "On-site", Icon: Car },
              {
                title: "24-Hour Front Desk",
                detail: "Always staffed",
                Icon: Bell,
              },
              {
                title: "Comfortable Bedding",
                detail: "Quality mattresses",
                Icon: Bed,
              },
              {
                title: "Laundry Service",
                detail: "On request",
                Icon: CheckCircle2,
              },
              {
                title: "Printer & Scanner",
                detail: "Business facility",
                Icon: Printer,
              },
            ].map(({ title, detail, Icon }) => (
              <li
                key={title}
                className="fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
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
  );
}
