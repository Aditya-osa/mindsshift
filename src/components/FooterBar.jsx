import { useRef } from 'react';
import { useTimeline } from '../lib/timeline';
import { LINKS } from '../content';

export default function FooterBar() {
  const extra = useRef(null);
  useTimeline((t) => { extra.current.classList.toggle('is-in', t > 9.2); });
  return (
    <footer className="footbar">
      <p>Insightful Integrated Outreach for luxury hospitality — partnering with Taj, The Leela, Marriott, ITC and Hyatt since 2011.</p>
      <div className="footbar__social">
        <div className="footbar__title">
          <span>Visit our socials:</span>
          <span ref={extra} className="footbar__extra"><span>&amp;</span><span>Studios</span></span>
        </div>
        <ul>
          {[['Instagram', LINKS.insta], ['Studios', LINKS.dribbble], ['YouTube', LINKS.linkedin]].map(([name, href]) => (
            <li key={name}><a href={href} target="_blank" rel="noreferrer"><span data-text={`→ ${name}`}>→ {name}</span></a></li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
