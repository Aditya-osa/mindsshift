// NOTE: the reference video never opens the menu. This is a deliberately minimal
// placeholder so the button works. Restyle it once you have the real design.
import { useEffect } from 'react';
import { LINKS } from '../content';

const ITEMS = [['Home', 1.45], ['Work', 10.2], ['About', 17.8]];

export default function Menu({ open, goTo, onClose }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <nav className={`menu ${open ? 'is-open' : ''}`} inert={!open}>
      {ITEMS.map(([label, t], i) => (
        <button key={label} style={{ '--i': i }} onClick={() => goTo(t)}><span>{label}</span></button>
      ))}
      <a style={{ '--i': ITEMS.length }} href={LINKS.talk}><span>Contact</span></a>
    </nav>
  );
}
