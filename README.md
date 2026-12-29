# Portfolio recreation (React + GSAP ScrollTrigger + Lenis)

    npm install
    npm run dev            # local development
    npm run build          # production build in dist/
    npm run build:single   # one self-contained HTML file in dist-single/

## How it works
`src/lib/timeline.js` is one clock measured in **seconds of the reference video**.
Scroll drives it (`useScrollClock.js`, table `MAP`), and every component renders from it.
Open `/?t=5.33` to freeze any moment and compare it with that frame of the video.

## Replace these
| What | Where |
|---|---|
| 12 project images (800x492) | `src/assets/tiles/tile-01..12.jpg` (same names) |
| Logo mark | `src/components/Mark.jsx` |
| Loader disc (CSS stand-in for a 3D glass render) | `.orb` in `src/styles.css` |
| Fonts: Inter Tight + Instrument Serif (closest free matches) | `src/main.jsx`, `--sans` / `--serif` |
| Email, social links, project names and text | `src/content.js` |
| Marketing copy, including the 24-hour and client-count claims | `Hero.jsx`, `About.jsx`, `FooterBar.jsx` |

## Not shown in the video, so assumed
Menu overlay, hover effects, theme-button behaviour, project caption on hover,
logo/"Scroll down" clicks, and all tablet/mobile layouts. "See full" has no destination yet.
There is no footer section beyond the fixed bottom bar.

# mindsshift
