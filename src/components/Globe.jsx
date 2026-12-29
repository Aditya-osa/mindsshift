import { forwardRef } from 'react';
import { TILES } from '../content';

// rings of tiles on a sphere: [latitude, count, phase]
const RINGS = [[62, 4, 0], [32, 6, 22], [0, 8, 4], [-32, 6, 30], [-62, 4, 12]];
const CARDS = RINGS.flatMap(([lat, n, phase], r) =>
  Array.from({ length: n }, (_, i) => ({ lat, lon: (360 / n) * i + phase, src: TILES[(i * 5 + r * 3) % TILES.length] })));

const Globe = forwardRef(function Globe(_, ref) {
  return (
    <div ref={ref} className="globe" aria-hidden="true">
      <div className="globe__ball">
        {CARDS.map(({ lat, lon, src }) => (
          <img key={`${lat}-${lon}`} src={src} alt="" style={{ transform: `rotateY(${lon}deg) rotateX(${lat}deg) translateZ(var(--r))` }} />
        ))}
      </div>
    </div>
  );
});
export default Globe;
