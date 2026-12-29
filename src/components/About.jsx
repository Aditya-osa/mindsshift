import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useTimeline, state } from '../lib/timeline';
import { out3, range, smooth } from '../lib/math';
import Globe from './Globe';

const LINES = ['bring together strategy, creative,', 'production and distribution to', 'shape how guests experience and', 'remember luxury hospitality.'];

// Black bars sweep down the screen, leaving the dark section behind them
function barsPath(p, W, H) {
  const front = p * (H * 1.45);
  const solid = front - H * 0.38;
  let d = `M0 0H${W}V${Math.max(0, solid)}H0Z`;
  const bars = [[0.02, 0.085], [0.13, 0.06], [0.215, 0.04], [0.285, 0.022], [0.34, 0.008], [0.375, 0.003]];
  bars.forEach(([at, h]) => {
    const y = solid + at * H;
    if (y + h * H > 0 && y < H) d += `M0 ${y}H${W}V${y + h * H}H0Z`;
  });
  return `path("${d}")`;
}

export default function About({ onScrollDown }) {
  const root = useRef(null);
  const lines = useRef([]);
  const fades = useRef([]);
  const fringe = useRef(null);
  const globe = useRef(null);

  useTimeline((t, { W, H }) => {
    const el = root.current;
    const p = range(t, 15.32, 16.05);
    const vis = p > 0 ? 'visible' : 'hidden';
    if (el.style.visibility !== vis) el.style.visibility = vis;
    if (p <= 0) return;
    el.style.clipPath = p >= 1 ? 'none' : barsPath(p, W, H);
    el.style.setProperty('--navy', smooth(range(t, 16.4, 18.2)));
    fades.current.forEach((f) => { f.style.opacity = smooth(range(t, 16.02, 16.3)); });
    lines.current.forEach((line, i) => {
      const k = out3(range(t, 16.1 + i * 0.07, 16.5 + i * 0.07));
      line.style.transform = `translate3d(0,${(1 - k) * 110}%,0)`;
    });
    globe.current.style.opacity = smooth(range(t, 16.1, 16.6));
    fringe.current.style.setProperty('--fringe', smooth(range(t, 17.6, 18.0)));
  });

  useEffect(() => {
    const spin = () => {
      // Skip spinning the fixed 28-image 3D globe when not visible or covered by lower sections
      if (state.t < 15.9) return;
      const spacer = document.querySelector('.spacer');
      if (spacer && window.scrollY > spacer.offsetHeight + window.innerHeight * 0.25) return;
      const angle = (state.t - 16) * 14 + gsap.ticker.time * 5;
      globe.current.firstChild.style.transform = `rotateZ(-8deg) rotateX(-14deg) rotateY(${angle}deg)`;
    };
    gsap.ticker.add(spin);
    return () => gsap.ticker.remove(spin);
  }, []);

  const line = (i) => (el) => { lines.current[i] = el; };
  const fade = (i) => (el) => { fades.current[i] = el; };

  return (
    <section ref={root} className="about" aria-label="About us">
      <Globe ref={globe} />
      <p ref={fade(0)} className="about__label">• About MindShift / Our philosophy</p>
      <p ref={fade(1)} className="about__aside">Since 2011, we have partnered with Taj, The Leela, Marriott, ITC and Hyatt — grounded in Insights, Innovation, Integration and Integrity.</p>
      <h2 className="about__statement">
        <span className="mask"><span ref={line(0)}><b ref={fringe}>Every perception</b> can shift. We</span></span>
        {LINES.map((text, i) => <span className="mask" key={text}><span ref={line(i + 1)}>{text}</span></span>)}
      </h2>
      <button ref={fade(2)} className="about__scroll" onClick={onScrollDown}>↓ Scroll down</button>
    </section>
  );
}
