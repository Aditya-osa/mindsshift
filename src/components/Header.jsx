import { useEffect, useState } from 'react';
import { useTimeline } from '../lib/timeline';
import { LINKS } from '../content';
import Mark from './Mark';

export default function Header({ onLogo, onMenu, menuOpen }) {
  const [auto, setAuto] = useState({ dark: false, logo: false });
  const [override, setOverride] = useState(null);
  useTimeline((t) => {
    const next = { dark: t > 15.5, logo: t > 0.5 };
    setAuto((a) => {
      if (a.dark !== next.dark) setOverride(null);
      return a.dark === next.dark && a.logo === next.logo ? a : next;
    });
  });
  const dark = override ?? auto.dark;
  // The page itself only goes dark when the visitor asks: during the scripted
  // bar transition just the header changes, the light page is covered by <About>.
  useEffect(() => { document.documentElement.classList.toggle('theme-dark', override === true); }, [override]);

  return (
    <header className={`header ${dark ? 'theme-dark' : 'theme-light'}`}>
      <button className={`logo ${auto.logo ? 'is-in' : ''}`} onClick={onLogo} aria-label="Back to start"><Mark /></button>
      <div className="header__actions">
        <button className="theme" onClick={() => setOverride(!dark)} aria-label="Toggle colour theme" aria-pressed={dark}>
          {dark ? '☾' : '☼'}
        </button>
        <a className="pill pill--accent" href={LINKS.talk}><span data-text="Let’s talk">Let’s talk</span></a>
        <button className="pill pill--menu" onClick={onMenu} aria-expanded={menuOpen}>
          <span data-text={menuOpen ? 'Close' : 'Menu'}>{menuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </div>
    </header>
  );
}
