import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import imgLeft from '../assets/pixieset/00b-mountain-resort.jpg';
import '../about-mindshift.css';

gsap.registerPlugin(ScrollTrigger);

const CAMPAIGN_IMAGE = 'https://mind2shift.vercel.app/assets/about-campaign-UNnAJ8U5.jpg';

const INTRO_LINES = [
  'MindShift Interactive is an Insightful Integrated Outreach',
  'agency specialising in luxury hospitality. Since 2011, we',
  'have partnered with Taj, The Leela, Marriott, ITC and Hyatt',
  'to launch, reposition and drive demand for their brands.',
];

export default function AboutMindShift() {
  const sectionRef = useRef(null);
  const leftPhotoRef = useRef(null);
  const leftImgRef = useRef(null);

  // Master coordinated GSAP ScrollTrigger entrance timeline
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1081px)',
        isCompact: '(max-width: 1080px)',
      },
      (context) => {
        const { isDesktop } = context.conditions;
        const k = isDesktop ? 1 : 0.55;

        // Scroll-synchronized assembly timeline: every element arrives from its own
        // direction and settles cleanly into the exact reference layout as the user scrolls.
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            end: isDesktop ? 'top 14%' : 'top 22%',
            scrub: 0.9,
          },
        });

        // Background rectangle (slower layered depth) — expands horizontally from left
        tl.from(
          '.am-blush',
          { scaleX: 0, opacity: 0, duration: 0.85, transformOrigin: 'left center' },
          0,
        );

        // Decorative orb glides in softly from the right edge
        tl.from(
          '.am-edge-orb',
          { x: 40 * k, scale: 0.55, opacity: 0, duration: 0.75 },
          0.05,
        );

        // Left side: rule expands, ABOUT MINDSHIFT enters from left
        tl.from(
          '.am-dash',
          { scaleX: 0, duration: 0.45, transformOrigin: 'left center' },
          0.04,
        ).from(
          '.am-label',
          { x: -72 * k, opacity: 0, duration: 0.55 },
          0.08,
        );

        // Intro paragraph rises line by line from the bottom
        tl.from(
          '.am-line',
          { yPercent: 108, opacity: 0, duration: 0.5, stagger: 0.06 },
          0.18,
        );

        // Brand statement slides upward with slight delay
        tl.from(
          '.am-statement',
          { yPercent: 108, opacity: 0, duration: 0.5 },
          0.36,
        );

        // Bottom-left image enters from left with a left-to-right clip-path reveal
        tl.from(
          '.am-photo--left',
          { x: -64 * k, clipPath: 'inset(0% 100% 0% 0%)', opacity: 0, duration: 0.65 },
          0.22,
        ).from(
          '.am-photo--left img',
          { scale: 0.94, duration: 0.7 },
          0.22,
        );

        // Centre typography: INSIGHTFUL from below, INTEGRATED from above (faster foreground layer)
        tl.from(
          '.am-vword--low',
          { y: isDesktop ? 105 : 32, opacity: 0, duration: 0.62 },
          0.14,
        ).from(
          '.am-vword--high',
          { y: isDesktop ? -105 : 32, opacity: 0, duration: 0.62 },
          0.22,
        );

        // Right main hospitality image enters from the right with smooth clip-path reveal
        tl.from(
          '.am-photo--right',
          { x: 84 * k, clipPath: 'inset(0% 0% 0% 100%)', opacity: 0, duration: 0.72 },
          0.16,
        ).from(
          '.am-photo--right img',
          { scale: 1.09, duration: 0.78 },
          0.16,
        );

        // Bottom control: EXPLORE rises from below
        tl.from(
          '.am-pill',
          { y: 38 * k, opacity: 0, duration: 0.45 },
          0.52,
        );

        // Multi-layer scroll-linked parallax timeline (reverses smoothly when scrolling up).
        // Depth layers: Background (slow) < Content & Images (medium) < Large Typography (fastest).
        const pScale = isDesktop ? 1 : 0.38;
        const pTl = gsap.timeline({
          defaults: { ease: 'none', immediateRender: false },
          scrollTrigger: {
            trigger: el,
            start: isDesktop ? 'top 14%' : 'top 22%',
            end: 'bottom top',
            scrub: 1,
          },
        });

        // Background layer (slow)
        pTl
          .to('.am-blush', { y: 26 * pScale }, 0)
          .to('.am-edge-orb', { y: 48 * pScale }, 0);

        // Content & images layer (medium — distinct speeds for subtle 3D depth)
        pTl
          .to('.am-label', { y: -16 * pScale }, 0)
          .to('.am-intro', { y: -9 * pScale }, 0)
          .to('.am-statement', { y: -22 * pScale }, 0)
          .to('.am-photo--left', { y: -32 * pScale }, 0)
          .to('.am-photo--right', { y: -42 * pScale }, 0)
          .to('.am-pill', { y: -18 * pScale }, 0);

        // Large display typography layer (fastest opposing movement on desktop only to prevent mobile overlap)
        if (isDesktop) {
          pTl
            .to('.am-vword--low', { y: -52 }, 0)
            .to('.am-vword--high', { y: 46 }, 0);
        }
      },
      sectionRef,
    );

    return () => mm.revert();
  }, []);

  // Subtle floating mouse-follow effect on the left hospitality image (desktop pointer only)
  useEffect(() => {
    const box = leftPhotoRef.current;
    const img = leftImgRef.current;
    if (!box || !img) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const toX = gsap.quickTo(img, 'x', { duration: 0.55, ease: 'power3.out' });
    const toY = gsap.quickTo(img, 'y', { duration: 0.55, ease: 'power3.out' });
    const toScale = gsap.quickTo(img, 'scale', { duration: 0.7, ease: 'power3.out' });

    const onMove = (e) => {
      const r = box.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      toX(nx * -8);
      toY(ny * -6);
    };
    const onEnter = () => toScale(1.06);
    const onLeave = () => {
      toX(0);
      toY(0);
      toScale(1);
    };

    box.addEventListener('pointerenter', onEnter);
    box.addEventListener('pointermove', onMove, { passive: true });
    box.addEventListener('pointerleave', onLeave);
    return () => {
      box.removeEventListener('pointerenter', onEnter);
      box.removeEventListener('pointermove', onMove);
      box.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section ref={sectionRef} id="about-mindshift" className="am" aria-labelledby="am-heading">
      <div className="am-edge-orb" aria-hidden="true" />
      <div className="am-inner">
        <div className="am-blush" aria-hidden="true" />

        <div className="am-grid">
          {/* Left column: rule + heading + line-by-line intro + statement + landscape photo */}
          <div className="am-left">
            <span className="am-dash" aria-hidden="true" />
            <div className="am-mask">
              <h2 id="am-heading" className="am-label">ABOUT MINDSHIFT</h2>
            </div>
            <p className="am-intro">
              {INTRO_LINES.map((line) => (
                <span key={line} className="am-mask">
                  <span className="am-line">{line}</span>
                </span>
              ))}
            </p>
            <div className="am-mask am-statement-mask">
              <p className="am-statement">SHIFTING PERSPECTIVES IN HOSPITALITY.</p>
            </div>
            <div ref={leftPhotoRef} className="am-photo am-photo--left">
              <img
                ref={leftImgRef}
                src={imgLeft}
                alt="Luxury mountain resort lifestyle reflection"
                loading="lazy"
                draggable="false"
              />
            </div>
          </div>

          {/* Center column: staggered vertical serif typography */}
          <div className="am-center" aria-hidden="true">
            <span className="am-vword am-vword--low">INSIGHTFUL</span>
            <span className="am-vword am-vword--high">INTEGRATED</span>
          </div>

          {/* Right column: tall portrait photo + minimal editorial controls */}
          <div className="am-right">
            <div className="am-photo am-photo--right">
              <img
                src={CAMPAIGN_IMAGE}
                alt="MindShift luxury hospitality campaign"
                loading="lazy"
                draggable="false"
              />
            </div>

            <div className="am-controls">
              <a href="#work" className="am-pill">
                <span>EXPLORE</span>
                <span className="am-pill__arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
