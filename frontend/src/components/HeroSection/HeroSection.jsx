import React, { useEffect, useRef, useState } from 'react';
import styles from './HeroSection.module.css';

export default function HeroSection() {
  const slides = [
    { kicker: 'Daily essentials', title: 'Stock up on what keeps your day moving.', sub: 'Fresh items, useful prices and a calmer way to shop locally.', accent: 'Everyday value' },
    { kicker: 'Local discovery', title: 'Find more of what your neighbourhood makes.', sub: 'Explore products from shops, vendors and businesses around you.', accent: 'Closer to home' },
    { kicker: 'Built for business', title: 'A better digital shelf for growing businesses.', sub: 'Xstore gives products a place to be discovered, compared and ordered.', accent: 'Made to grow' },
  ];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef(null);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const move = (direction) => setActive((current) => (current + direction + slides.length) % slides.length);
  const slide = slides[active];

  return (
    <section className={styles.wrap}>
      <div className={styles.container}>
        <div className={styles.carousel} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }} onTouchEnd={(event) => { if (touchStart.current == null) return; const distance = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(distance) > 40) move(distance < 0 ? 1 : -1); touchStart.current = null; }}>
          <div className={styles.mainBanner}>
          <div className={styles.bannerLeft}>
            <div className={styles.bannerKicker}>{slide.kicker}</div>
            <h1 className={styles.bannerTitle}>{slide.title}</h1>
            <div className={styles.bannerSub}>{slide.sub}</div>
          </div>

          <div className={styles.bannerRight}>
            <div className={styles.promoBadge}>
              <div className={styles.badgeTop}>Xstore</div>
              <div className={styles.badgeBottom}>{slide.accent}</div>
            </div>
          </div>
          <div className={styles.carouselControls} aria-label="Promotional banner controls">
            <button type="button" onClick={() => move(-1)} aria-label="Previous promotion">←</button>
            <div className={styles.dots}>{slides.map((item, index) => <button key={item.kicker} type="button" className={index === active ? styles.activeDot : ''} onClick={() => setActive(index)} aria-label={`Show ${item.kicker} promotion`} aria-current={index === active ? 'true' : undefined} />)}</div>
            <button type="button" onClick={() => move(1)} aria-label="Next promotion">→</button>
          </div>
        </div>
        </div>

        <div className={styles.promoGrid}>
          <article className={styles.cardPharmacy}>
            <div className={styles.cardTitle}>Pharmacy</div>
            <div className={styles.cardText}>
              Pharmacy at your doorstep! Cough syrups, pain relief sprays &amp; more
            </div>
            <button type="button" className={styles.orderBtn} onClick={() => { window.location.href = '/categories?category=Pharmacy'; }}>
              Order Now
            </button>
          </article>

          <article className={styles.cardPet}>
            <div className={styles.cardTitle}>Pet Care</div>
            <div className={styles.cardText}>
              Pet care supplies at your door. Food, treats, toys &amp; more
            </div>
            <button type="button" className={styles.orderBtn} onClick={() => { window.location.href = '/categories?category=Pet%20Care'; }}>
              Order Now
            </button>
          </article>

          <article className={styles.cardBaby}>
            <div className={styles.cardTitle}>Baby Care</div>
            <div className={styles.cardText}>No time for a diaper run? Get baby care essentials</div>
            <button type="button" className={styles.orderBtn} onClick={() => { window.location.href = '/categories?category=Baby%20Care'; }}>
              Order Now
            </button>
          </article>
        </div>

      </div>
    </section>
  );
}

