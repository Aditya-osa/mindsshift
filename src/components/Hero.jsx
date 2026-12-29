import { useRef } from 'react';
import { useTimeline } from '../lib/timeline';
import { range, smooth, splineKeys } from '../lib/math';

// Horizontal offset (px in 1600px reference frame) from centre: 0 = locked in centre
const MIND_X = [
  [0.08, -1160], [0.25, -720], [0.42, -320], [0.56, 0], [7.35, 0],
  [7.73, 380], [7.92, 820], [8.12, 1280],
];
const SHIFT_X = [
  [0.10, -1160], [0.27, -720], [0.44, -320], [0.58, 0], [7.35, 0],
  [7.73, -380], [7.92, -820], [8.12, -1280],
];
// Vertical offset (px in 832px reference frame) for the centre "I" pillar: comes from below
const PILLAR_Y = [
  [0.14, 760], [0.34, 420], [0.52, 80], [0.64, 0], [7.35, 0],
  [7.76, 360], [8.05, 820],
];

export default function Hero() {
  const wrap = useRef(null);
  const mind = useRef(null);
  const shift = useRef(null);
  const pillar = useRef(null);
  const sub = useRef(null);
  const last = useRef([null, null, null]);

  useTimeline((t, { W, H, portrait, sx, sy }) => {
    if (t > 8.4) return;
    const scale = portrait ? W / 760 : Math.min(sx, sy) * 1.12;
    if (wrap.current) {
      wrap.current.style.transform = `translate(-50%, -50%) scale(${scale})`;
    }

    const mx = splineKeys(MIND_X, t);
    const fx = splineKeys(SHIFT_X, t);
    const py = splineKeys(PILLAR_Y, t);

    const applyMotion = (ref, x, y, i) => {
      const el = ref.current;
      if (!el) return;
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      const prev = last.current[i] ?? (i === 2 ? y : x);
      const v = Math.max(-28, Math.min(28, ((i === 2 ? y : x) - prev) * 0.25));
      last.current[i] = i === 2 ? y : x;
      const smear = Math.min(1, Math.max(0, (Math.abs(v) - 2) / 10));
      if (i < 2) {
        el.style.filter = smear > 0.04 ? `drop-shadow(${-v * 0.35}px 0 rgba(20,18,20,${(0.18 * smear).toFixed(3)}))` : 'none';
      } else {
        el.style.filter = smear > 0.04 ? `drop-shadow(0 ${-v * 0.35}px rgba(20,18,20,${(0.18 * smear).toFixed(3)}))` : 'none';
      }
    };

    applyMotion(mind, mx, 0, 0);
    applyMotion(shift, fx, 0, 1);
    applyMotion(pillar, 0, py, 2);

    const a = smooth(range(t, 0.56, 0.92)) * (1 - range(t, 7.35, 7.7));
    if (sub.current) {
      sub.current.style.opacity = a;
      sub.current.style.transform = `translate3d(0, ${(1 - a) * 18}px, 0)`;
    }
  });

  return (
    <section className="hero" aria-label="MindShift Interactive — Insightful Integrated Outreach">
      <div ref={wrap} className="ms-logo">
        <div className="ms-lockup">
          <div ref={mind} className="ms-row ms-row--top" aria-hidden="true">
            <span className="ms-left">M</span>
            <span className="ms-slot" />
            <span className="ms-right">ND</span>
          </div>
          <div ref={shift} className="ms-row ms-row--bot" aria-hidden="true">
            <span className="ms-left">SH</span>
            <span className="ms-slot" />
            <span className="ms-right ms-right--ft">FT<i className="ms-dot" /></span>
          </div>
          <div ref={pillar} className="ms-pillar" aria-hidden="true">
            <span className="ms-cap" />
            <span className="ms-stem">
              <span className="ms-stem-inner">INTERACTIVE</span>
            </span>
          </div>
        </div>
        <p ref={sub} className="ms-sub">Insightful Integrated Outreach</p>
      </div>
    </section>
  );
}
