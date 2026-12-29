// One clock drives every scene. T is expressed in seconds of the reference video,
// so any scroll position can be compared 1:1 with a video frame.
import { useEffect, useRef } from 'react';

const subscribers = new Set();
export const state = { t: 0 };

export const viewport = () => {
  const W = window.innerWidth;
  const H = window.innerHeight;
  return { W, H, portrait: W / H < 0.95, sx: W / 1600, sy: H / 832 };
};

export function setTime(t) {
  state.t = t;
  const v = viewport();
  subscribers.forEach((fn) => fn(t, v));
}

export function useTimeline(render) {
  const ref = useRef(render);
  ref.current = render;
  useEffect(() => {
    const fn = (t, v) => ref.current(t, v);
    subscribers.add(fn);
    fn(state.t, viewport());
    return () => subscribers.delete(fn);
  }, []);
}
