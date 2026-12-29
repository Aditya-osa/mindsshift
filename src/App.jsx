import { useRef, useState } from 'react';
import { INTRO_END, useScrollClock } from './lib/useScrollClock';
import Header from './components/Header';
import Loader from './components/Loader';
import Hero from './components/Hero';
import Ribbon from './components/Ribbon';
import Work from './components/Work';
import About from './components/About';
import FooterBar from './components/FooterBar';
import ExploreBrief from './components/ExploreBrief';
import AboutMindShift from './components/AboutMindShift';
import MarqueeClients from './components/MarqueeClients';
import Footer from './components/Footer';
import Menu from './components/Menu';

export default function App() {
  const spacer = useRef(null);
  const clock = useScrollClock(spacer);
  const [menu, setMenu] = useState(false);
  const goTo = (t) => { setMenu(false); clock.current.goTo(t); };

  return (
    <>
      <main className="stage">
        <Hero />
        <Ribbon />
        <Work />
        <FooterBar />
        <About onScrollDown={() => goTo(19.6)} />
        <Loader />
      </main>
      <Header onLogo={() => goTo(INTRO_END)} onMenu={() => setMenu((m) => !m)} menuOpen={menu} />
      <Menu open={menu} goTo={goTo} onClose={() => setMenu(false)} />
      <div ref={spacer} className="spacer" />
      <ExploreBrief />
      <AboutMindShift />
      <MarqueeClients />
      <Footer />
    </>
  );
}
