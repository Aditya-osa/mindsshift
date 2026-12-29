import { useRef } from 'react';
import { useTimeline } from '../lib/timeline';
import { inOut, lerp, range } from '../lib/math';
import Mark from './Mark';

export default function Loader() {
  const orb = useRef(null);
  useTimeline((t, { W, H, sx }) => {
    const k = inOut(range(t, 0.18, 0.56));
    const big = Math.max(260 * sx, 130);
    const size = lerp(big, 36 * Math.max(sx, 0.75), k);
    const pad = 20 * Math.max(sx, 0.75);
    const x = lerp(W / 2 - big / 2, pad, k);
    const y = lerp(H * 0.48 - big / 2, 4 * Math.max(sx, 0.75), k);
    Object.assign(orb.current.style, {
      width: `${size}px`, height: `${size}px`,
      transform: `translate3d(${x}px,${y}px,0)`,
      opacity: 1 - range(t, 0.46, 0.6),
      visibility: t > 0.6 ? 'hidden' : 'visible',
    });
  });
  return <div ref={orb} className="orb"><Mark /></div>;
}
