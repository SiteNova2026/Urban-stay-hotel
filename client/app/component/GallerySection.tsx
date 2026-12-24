import '../styles/GallerySection.scss';
export default function GallerySection() {
  return (
    <section
      className="gallery-section"
      id="gallery"
      aria-labelledby="gallery-title"
    >
      <div className="gallery-inner">
        <div className="gallery-heading">
          <div>
            <p
              className="gallery-kicker fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              <span></span> Visual story
            </p>
            <h2
              id="gallery-title fade-in-bottom"
              data-scroll-animate
              data-scroll-delay="120"
            >
              A Glimpse&nbsp;
              <em
                className="fade-in-bottom"
                data-scroll-animate
                data-scroll-delay="120"
              >
                Inside Urban Stay
              </em>
            </h2>
          </div>
          <p
            className="fade-in-bottom"
            data-scroll-animate
            data-scroll-delay="120"
          >
            Every space is designed with purpose. Every detail considered. Add
            your own images to bring this gallery to life.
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
  );
}
