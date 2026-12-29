import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import imgHospitality from '../assets/pixieset/00a-le-meridien.jpg';
import imgBrand from '../assets/pixieset/02-icon-of-india-leela.png';
import imgDigital from '../assets/pixieset/09-wasabi-by-morimoto.jpg';
import imgCampaigns from '../assets/pixieset/07-timeless-weddings-taj.jpg';
import imgCorporate from '../assets/pixieset/14-moxy-bengaluru-airport.jpeg';
import '../explore-brief.css';

gsap.registerPlugin(ScrollTrigger);

const BRIEFS = [
  {
    index: '01',
    title: 'Launch your brand',
    caption: 'Positioning, identity and launch campaigns for new hospitality openings',
    image: imgHospitality,
    alt: 'Le Meridien twilight exterior',
  },
  {
    index: '02',
    title: 'Reposition your offerings',
    caption: 'Reframing established properties to shift perceptions and attract guests',
    image: imgBrand,
    alt: 'Icon of India by The Leela',
  },
  {
    index: '03',
    title: 'Elevate your presence',
    caption: 'Editorial direction, digital storytelling and cultural relevance',
    image: imgDigital,
    alt: 'Wasabi by Morimoto at The Taj Mahal Palace',
  },
  {
    index: '04',
    title: 'Build demand for your offerings',
    caption: 'Targeted acquisition, dining and stay campaigns built for results',
    image: imgCampaigns,
    alt: 'Timeless Weddings by Taj',
  },
  {
    index: '05',
    title: 'Commission a film',
    caption: 'Stills, films and content production through MindShift Studios',
    image: imgCorporate,
    alt: 'Moxy Bengaluru Airport lifestyle photography',
  },
];

export default function ExploreBrief() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.eb-head__reveal', {
        y: 44,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.eb-head',
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('.eb-card', {
        y: 36,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.eb-grid',
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="explore-brief" className="eb" aria-labelledby="eb-title">
      <div className="eb-inner">
        <header className="eb-head">
          <div className="eb-mask">
            <h2 id="eb-title" className="eb-title eb-head__reveal">
              Explore by <em>Brief</em>
            </h2>
          </div>
          <div className="eb-mask">
            <p className="eb-copy eb-head__reveal">
              Every project begins with a different perspective. Explore our work through the
              experiences, ideas and ambitions that shape each brief.
            </p>
          </div>
        </header>

        <div className="eb-grid">
          {BRIEFS.map((brief) => (
            <article key={brief.index} className="eb-card">
              <div className="eb-media">
                <img src={brief.image} alt={brief.alt} loading="lazy" draggable="false" />
              </div>
              <div className="eb-meta">
                <div className="eb-meta__row">
                  <span className="eb-index">[{brief.index}]</span>
                  <h3 className="eb-card__title">{brief.title}</h3>
                  <span className="eb-arrow" aria-hidden="true">↗</span>
                </div>
                <p className="eb-card__caption">{brief.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
