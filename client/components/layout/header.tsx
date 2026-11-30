import contact from "../../utils/json/contact.json";
export default function Header() {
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
          <a className="brand" href="#home" aria-label="Urban Stay home">
            <img src="/images/logo.jpg" alt="Urban Stay" />
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded="false"
            aria-controls="primary-navigation"
          >
            Menu
          </button>
          <nav
            className="site-nav"
            id="primary-navigation"
            aria-label="Main navigation"
          >
            <ul className="nav-links">
              <li>
                <a href="/">Home</a>
              </li>
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="/rooms">Rooms</a>
              </li>
              <li>
                <a href="#facilities">Facilities</a>
              </li>
              <li>
                <a href="#gallery">Gallery</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>
          </nav>
          <a className="book-button" href="/book-now">
            Book now
          </a>
        </div>
      </div>
    </header>
  );
}
