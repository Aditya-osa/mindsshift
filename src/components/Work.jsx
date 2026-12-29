import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useTimeline } from '../lib/timeline';
import { lerp, out3, range, smooth } from '../lib/math';
import { PROJECTS, TILES } from '../content';

// where each tile flies in from (offset in reference px)
const FROM = [[-700,-80],[0,-500],[700,-40],[560,10],[-640,80],[-60,560],[60,600],[620,120],[-420,160],[0,340],[0,380],[560,40]];
const X = [263, 540, 813, 1084];
const Y = [188, 362, 535];

export default function Work() {
  const tiles = useRef([]);
  const info = useRef(null);
  const see = useRef(null);
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(null);
  const [shown, setShown] = useState(PROJECTS[0]);
  const lines = useRef(null);
  const wasHidden = useRef(false);

  useTimeline((t, { W, H, portrait, sx, sy }) => {
    const outOfRange = t < 7.75 || t > 16.35;
    if (outOfRange) {
      if (!wasHidden.current) {
        tiles.current.forEach((el) => { if (el) el.style.visibility = 'hidden'; });
        if (see.current) see.current.style.visibility = 'hidden';
        if (info.current) info.current.style.visibility = 'hidden';
        wasHidden.current = true;
      }
      return;
    }
    wasHidden.current = false;
    const cols = portrait ? 3 : 4;
    const tw = portrait ? (W - 32 - 16) / 3 : 260 * Math.min(sx, sy);
    const th = portrait ? tw * 0.66 : tw * (160 / 260);
    const gx = portrait ? 8 : tw * (16 / 260);
    const gy = portrait ? 8 : tw * (13 / 260);
    const gridW = cols * tw + (cols - 1) * gx;
    const gridH = (12 / cols) * th + (12 / cols - 1) * gy;
    const left = (W - gridW) / 2;
    const top = portrait ? H * 0.53 - gridH / 2 : H * (441 / 832) - gridH / 2;

    tiles.current.forEach((el, i) => {
      const k = out3(range(t, 7.82 + i * 0.06, 8.52 + i * 0.065));
      const x = left + (i % cols) * (tw + gx) + (1 - k) * FROM[i][0] * sx * 1.25;
      const y = top + Math.floor(i / cols) * (th + gy) + (1 - k) * FROM[i][1] * sy * 1.25;
      Object.assign(el.style, {
        width: `${tw}px`, height: `${th}px`,
        transform: `translate3d(${x}px,${y}px,0) scale(${lerp(0.9, 1, k)})`,
        visibility: k > 0 && t < 16.2 ? 'visible' : 'hidden',
        opacity: i === 11 ? 0.62 : 1,
      });
    });

    const show = (el, a, b) => {
      const k = smooth(range(t, a, b));
      el.style.opacity = t > 16.2 ? 0 : k;
      el.style.visibility = k > 0 && t < 16.2 ? 'visible' : 'hidden';
      el.style.translate = `0 ${(1 - k) * 18}px`;
    };
    show(see.current, 8.75, 9.0);
    show(info.current, 8.9, 9.35);
    const headY = portrait ? Math.max(62, top - 132) : top - 90 * Math.min(sx, sy);
    info.current.style.left = `${left}px`;
    info.current.style.top = `${headY}px`;
    see.current.style.left = `${left + gridW}px`;
    see.current.style.top = portrait ? `${top + gridH + 16}px` : `${headY}px`;

    setIndex(PROJECTS.reduce((acc, p, i) => (t >= p.at ? i : acc), 0));
  });

  const project = hover != null ? PROJECTS[hover] : PROJECTS[index];

  // "slice" swap: the caption squashes into a sliver, changes, then re-opens
  useEffect(() => {
    if (project === shown) return undefined;
    const parts = lines.current.querySelectorAll('[data-line]');
    const tween = gsap.to(parts, {
      scaleY: 0.04, opacity: 0, y: 8, duration: 0.16, stagger: 0.03, ease: 'power2.in',
      onComplete: () => setShown(project),
    });
    return () => tween.kill();
  }, [project, shown]);

  useEffect(() => {
    const parts = lines.current.querySelectorAll('[data-line]');
    gsap.to(parts, { scaleY: 1, opacity: 1, y: 0, duration: 0.3, stagger: 0.05, ease: 'power3.out', overwrite: true });
  }, [shown]);

  return (
    <section className="work" aria-label="Selected work">
      <div ref={info} className="work__info">
        <div ref={lines} className="work__lines">
          <h2 data-line><small>[{shown.n}]</small>{shown.name}</h2>
          <p data-line>{shown.text}</p>
        </div>
      </div>
      <a ref={see} className="see" href={`#project-${shown.n}`} onClick={(e) => e.preventDefault()}>
        <span data-text="→ See full">→ See full</span>
      </a>
      {TILES.map((src, i) => {
        const p = PROJECTS.findIndex((x) => x.tile === i);
        return (
          <figure key={src.slice(-40) + i} ref={(el) => { tiles.current[i] = el; }} className="tile"
            onPointerEnter={() => p >= 0 && setHover(p)} onPointerLeave={() => setHover(null)}>
            <img src={src} alt={`Project ${i + 1}`} draggable="false" />
          </figure>
        );
      })}
    </section>
  );
}
