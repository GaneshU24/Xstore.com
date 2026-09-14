import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { leadershipGroups } from './leadershipData';
import styles from './AboutPage.module.css';

const audience = [
  ['Small shops', 'Bring a trusted local business online and make its everyday work easier to discover.'],
  ['Home businesses', 'Give products made at home a clearer path to new customers.'],
  ['Local vendors', 'Create more room to grow beyond familiar streets and regular footfall.'],
  ['Wholesalers', 'Showcase products and build a stronger digital distribution presence.'],
  ['Manufacturers', 'Turn the products you make into a recognizable, discoverable brand.'],
  ['Product creators', 'Give unique ideas a place to meet people looking for something different.'],
  ['Service providers', 'Present your expertise and connect with a wider customer base.'],
  ['Individual entrepreneurs', 'Start with a product, service, idea or dream and build from there.'],
];

const values = [
  ['Entrepreneur first', 'We respect the people behind every business.'],
  ['Customer focus', 'We build around genuine customer needs.'],
  ['Innovation', 'We continuously improve how commerce works.'],
  ['Accessibility', 'Technology should be usable by everyone.'],
  ['Trust', 'Transparent and responsible business matters.'],
  ['Growth', 'Businesses deserve opportunities to evolve.'],
  ['Long-term thinking', 'We build for sustainable progress over short-term hype.'],
  ['Community', 'Local businesses and entrepreneurs are part of the ecosystem.'],
];

const growthSteps = ['Local business', 'Online presence', 'More discovery', 'More customers', 'Stronger brand', 'Larger market', 'National opportunity', 'Global opportunity'];
const journeySteps = ['Idea', 'Vision', 'Foundation', 'Product development', 'Business partners', 'Customer ecosystem', 'City expansion', 'National expansion', 'Global vision'];
const navItems = [['Story', 'story'], ['Mission', 'mission'], ['Who we serve', 'serve'], ['How we help', 'help'], ['Values', 'values'], ['Leadership', 'leadership'], ['Journey', 'journey'], ['Contact', 'contact']];

function Reveal({ children, className = '' }) {
  const [visible, setVisible] = useState(false);
  const ref = React.useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`${styles.reveal} ${visible ? styles.revealed : ''} ${className}`}>{children}</div>;
}

function SectionHeading({ eyebrow, title, text }) {
  return <div className={styles.sectionHeading}><p className={styles.eyebrow}>{eyebrow}</p><h2>{title}</h2>{text && <p className={styles.sectionIntro}>{text}</p>}</div>;
}

function ProfileModal({ member, onClose }) {
  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = ''; };
  }, [onClose]);

  return <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={styles.profileModal} role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <button className={styles.closeButton} type="button" onClick={onClose} aria-label="Close profile">×</button>
      <div className={styles.profileHeader}>
        <div className={styles.profilePhoto} aria-label={`${member.name} photo placeholder`}>{member.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
        <div><p className={styles.eyebrow}>{member.department}</p><h2 id="profile-title">{member.name}</h2><p className={styles.profileRole}>{member.designation}</p><p className={styles.profileResponsibility}>{member.responsibility}</p></div>
      </div>
      <div className={styles.profileSections}>{Object.entries(member.sections).map(([label, value]) => <article key={label}><h3>{label}</h3><p>{value}</p></article>)}</div>
      <p className={styles.profileNote}>Profile details can be updated from the central leadership data source as information becomes available.</p>
    </section>
  </div>;
}

function LeaderCard({ member, onOpen }) {
  return <button className={`${styles.leaderCard} ${member.featured ? styles.featuredLeader : ''}`} type="button" onClick={() => onOpen(member)}>
    <div className={styles.leaderPhoto} aria-hidden="true">{member.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
    <div className={styles.leaderBody}><p className={styles.cardKicker}>{member.department}</p><h3>{member.name}</h3><p className={styles.leaderRole}>{member.designation}</p><p className={styles.leaderResponsibility}>{member.responsibility}</p><span className={styles.viewProfile}>View profile <span aria-hidden="true">↗</span></span></div>
  </button>;
}

export default function AboutPage() {
  const [selectedMember, setSelectedMember] = useState(null);

  useEffect(() => {
    document.title = 'Xstore — Empowering Businesses to Grow Beyond Boundaries';
    const description = 'Xstore is building a digital commerce platform designed to help shops, vendors, entrepreneurs, creators and businesses connect with customers and pursue new opportunities.';
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    return () => { document.title = 'XSTORE - Quick Commerce'; };
  }, []);

  return <div className={styles.page}>
    <nav className={styles.anchorNav} aria-label="About Xstore sections">{navItems.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>

    <header className={styles.hero} id="story">
      <div className={styles.heroGrid}><div className={styles.heroCopy}><p className={styles.eyebrow}>THE XSTORE STORY</p><h1>Every successful business starts with someone’s dream.</h1><p className={styles.heroText}>Xstore is being built for people who have invested their time, money, effort and years of hard work into a business, and want an opportunity to take it further.</p><div className={styles.heroActions}><Link className={styles.primaryButton} to="/seller">Start selling <span aria-hidden="true">↗</span></Link><a className={styles.textButton} href="#leadership">Meet the people behind Xstore <span aria-hidden="true">↓</span></a></div></div><div className={styles.heroPanel}><span className={styles.panelLabel}>A growth vision</span><strong>Area</strong><span>→</span><strong>Town</strong><span>→</span><strong>City</strong><span>→</span><strong>Country</strong><small>Built step by step, with ambition and honesty.</small></div></div>
      <div className={styles.heroSignals}><span><b>01</b> Local roots</span><span><b>02</b> Digital opportunity</span><span><b>03</b> Global possibility</span></div>
    </header>

    <main>
      <Reveal><section className={styles.section} id="mission"><SectionHeading eyebrow="WHY WE EXIST" title="A business should not be limited to the people who walk past it." text="Xstore aims to help local businesses become discoverable online, present their products with confidence and pursue opportunities beyond their traditional boundaries." /><div className={styles.missionGrid}><article className={styles.statement}><span>Our mission</span><p>To build accessible digital commerce infrastructure that helps businesses of every size discover new opportunities, build their brand and connect with customers.</p></article><article className={`${styles.statement} ${styles.darkStatement}`}><span>Our vision</span><p>To build a trusted global commerce ecosystem where a business can start locally, grow digitally and pursue opportunities in markets beyond its traditional boundaries.</p></article></div></section></Reveal>

      <Reveal><section className={`${styles.section} ${styles.tinted}`} id="serve"><SectionHeading eyebrow="WHO XSTORE IS FOR" title="Built around the people doing the real work." text="From a shop that has served one neighbourhood for years to a new idea being tested from home, Xstore is designed to make room for different kinds of ambition." /><div className={styles.audienceGrid}>{audience.map(([title, text], index) => <article className={styles.audienceCard} key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section></Reveal>

      <Reveal><section className={styles.section} id="help"><SectionHeading eyebrow="HOW WE HELP" title="We help your business get discovered." text="We build the tools and platform infrastructure that can help businesses reach the right customers. There are no guaranteed sales or outcomes: growth depends on the work, market and choices behind every business." /><div className={styles.helpList}>{['Digital product presence', 'Product discovery', 'Customer reach', 'Online visibility', 'Marketplace exposure', 'Brand building', 'Product presentation', 'Customer engagement', 'Digital ordering', 'Growth infrastructure'].map((item) => <span key={item}>↗ {item}</span>)}</div><div className={styles.partnerLine}><strong>Your business. Your product. Your dream.</strong><span>One platform to help you grow.</span></div></section></Reveal>

      <Reveal><section className={`${styles.section} ${styles.roadmapSection}`}><div><SectionHeading eyebrow="THE GROWTH VISION" title="From local roots to larger possibilities." text="Our vision is to help businesses unlock opportunities to grow beyond their traditional boundaries. The path will look different for every business." /><p className={styles.disclaimer}>Expansion can depend on product eligibility, logistics, laws, regulations, payments, taxation, shipping and country-specific requirements.</p></div><div className={styles.roadmap}>{growthSteps.map((step, index) => <div className={styles.roadmapStep} key={step}><span>{String(index + 1).padStart(2, '0')}</span><strong>{step}</strong>{index < growthSteps.length - 1 && <i aria-hidden="true">↓</i>}</div>)}</div></section></Reveal>

      <Reveal><section className={`${styles.section} ${styles.tinted}`} id="values"><SectionHeading eyebrow="WHAT GUIDES US" title="Values for the long road." /><div className={styles.valuesGrid}>{values.map(([title, text]) => <article key={title}><span className={styles.valueMark}>+</span><h3>{title}</h3><p>{text}</p></article>)}</div></section></Reveal>

      <Reveal><section className={styles.section} id="leadership"><SectionHeading eyebrow="THE PEOPLE BEHIND XSTORE" title="A team building technology around a simple belief." text="Great businesses deserve great opportunities. Meet the people currently shaping Xstore’s direction, with room for every profile to grow as the company does." />{leadershipGroups.map((group) => <div className={styles.leadershipGroup} key={group.label}><div className={styles.groupHeading}><h3>{group.label}</h3><p>{group.description}</p></div><div className={styles.leaderGrid}>{group.members.map((member) => <LeaderCard member={member} onOpen={setSelectedMember} key={member.name} />)}</div></div>)}</section></Reveal>

      <Reveal><section className={`${styles.section} ${styles.journeySection}`} id="journey"><SectionHeading eyebrow="COMPANY JOURNEY" title="A story still being written." text="Dates and milestones will be added as Xstore moves forward. The direction is clear; the work is ongoing." /><div className={styles.timeline}>{journeySteps.map((step, index) => <div key={step} className={styles.timelineItem}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{step}</strong><small>Milestone to be updated</small></div></div>)}</div></section></Reveal>

      <Reveal><section className={`${styles.section} ${styles.trustSection}`}><div><SectionHeading eyebrow="TRUST & TRANSPARENCY" title="Ambition is stronger when it is accountable." text="Xstore aims to earn trust through transparent business practices, clear policies, secure technology, responsible handling of customer information, verified processes where applicable, support and responsible communication." /></div><div className={styles.trustQuote}>“A platform should make opportunity feel clearer, not make promises bigger than the work.”</div></section></Reveal>

      <Reveal><section className={styles.cta} id="contact"><div><p className={styles.eyebrow}>A BIGGER NEXT STEP</p><h2>Have a business dream?</h2><p>Whether you run a small shop, build products from home, operate a growing business or are starting something new, Xstore is being built for entrepreneurs who want to think bigger.</p></div><div className={styles.ctaActions}><Link className={styles.primaryButton} to="/seller">Start selling</Link><Link className={styles.secondaryButton} to="/categories">Explore Xstore</Link><Link className={styles.secondaryButton} to="/customer-service">Contact Xstore</Link></div></section></Reveal>
    </main>
    {selectedMember && <ProfileModal member={selectedMember} onClose={() => setSelectedMember(null)} />}
  </div>;
}
