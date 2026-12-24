import '../styles/storySection.scss';
export default function OurStory() {
  return (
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
            Urban Stay was born from a simple belief that everyone deserves a
            place that feels like home, no matter how far they&apos;ve traveled.
            Nestled in the heart of Madurai, steps from the city&apos;s most
            beloved landmarks, we offer more than just a room.
          </p>
          <p>
            Whether you&apos;re a family visiting the Meenakshi Amman Temple, a
            professional on an extended corporate assignment, or a traveler
            seeking a clean, safe base Urban Stay greets you with the warmth of
            South Indian hospitality and the reliability of modern living.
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
  );
}
