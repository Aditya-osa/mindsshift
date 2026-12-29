import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { keys } from './math';
import { setTime, state } from './timeline';

gsap.registerPlugin(ScrollTrigger);

export const INTRO_END = 0.66;
export const END = 19.6;
// scroll progress -> reference seconds (long static holds in the video are compressed)
const MAP = [[0, INTRO_END], [0.015, 3.95], [0.10, 4.45], [0.20, 5.3], [0.32, 7.3], [0.43, 8.4], [0.52, 10.2], [0.73, 15.3], [0.79, 16.1], [0.86, 16.7], [1, END]];
const progressFor = (t) => keys(MAP.map(([p, s]) => [s, p]), t);

export function useScrollClock(spacer) {
  const api = useRef({ goTo: () => {} });

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      lerp: reduced ? 1 : 0.055,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      syncTouch: !reduced,
      syncTouchLerp: 0.07,
      touchMultiplier: 1.2,
    });
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    let intro;
    const trigger = ScrollTrigger.create({
      trigger: spacer.current,
      start: 'top top',
      end: 'bottom bottom',
    });

    lenis.on('scroll', ({ progress }) => {
      ScrollTrigger.update();
      if (!intro?.isActive()) setTime(keys(MAP, progress));
    });

    const scrollFor = (t) => trigger.start + progressFor(t) * (trigger.end - trigger.start);
    api.current.goTo = (t) => {
      if (intro?.isActive()) {
        intro.kill();
        lenis.start();
      }
      lenis.scrollTo(scrollFor(t), {
        duration: reduced ? 0 : 1.8,
        easing: (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x)),
      });
    };

    // ?t=5.3 freezes a moment (used for side-by-side comparison)
    if (query.has('t')) {
      const t = Number(query.get('t'));
      lenis.scrollTo(scrollFor(t), { immediate: true, force: true });
      setTime(t);
    } else {
      // loader: time-based, exactly like the first second of the reference
      lenis.stop();
      const clock = { t: 0 };
      intro = gsap.to(clock, {
        t: INTRO_END,
        duration: reduced ? 0.01 : 1.45,
        delay: reduced ? 0 : 0.25,
        ease: 'power1.out',
        onUpdate: () => setTime(clock.t),
        onComplete: () => lenis.start(),
      });
    }

    const onResize = () => { ScrollTrigger.refresh(); setTime(state.t); };
    window.addEventListener('resize', onResize);
    document.fonts.ready.then(() => setTime(state.t));

    return () => {
      window.removeEventListener('resize', onResize);
      intro?.kill();
      trigger.kill();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [spacer]);

  return api;
}
