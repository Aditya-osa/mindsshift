import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useTimeline } from '../lib/timeline';
import { smooth, splineKeys } from '../lib/math';
import { TILES } from '../content';

// Single continuous 3D helical ribbon in the 1600x832 reference frame.
// 12 tiles travel forward along ONE unified arc-length rail:
//   SEG_IN  (back,  z=1, left -> right): enters bottom-left, curves behind "Really fast"
//   SEG_MID (front, z=3, right -> left): wraps around a curved right cylinder in front of text
//   SEG_OUT (back,  z=1, left -> top-right): wraps behind left edge & sweeps diagonally behind "We design"
//
// Each control point is [x, centreY, height, shade].
const TILE_COUNT = 12;
const PITCH = 1.66; // tile width + small gap, as a multiple of local ribbon height
const GAP = 0.032;  // fractional gap between neighbouring tiles (split symmetrically)
const HALF_GAP = GAP / 2;

const SEG_IN_CTRL = [
  [280, 955, 68, 0.05],
  [365, 795, 74, 0.04],
  [460, 695, 78, 0.02],
  [605, 634, 80, 0.01],
  [835, 614, 82, 0.01],
  [1095, 588, 90, 0.01],
  [1325, 545, 108, 0.03],
  [1430, 488, 128, 0.07],
];

const SEG_OUT_CTRL = [
  [340, 298, 136, 0.02],
  [540, 256, 122, 0.02],
  [780, 206, 106, 0.02],
  [1060, 150, 90, 0.03],
  [1345, 98, 76, 0.04],
  [1680, 44, 64, 0.05],
];

function catmullRom(P, samplesPerSeg = 28) {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i];
    const b = P[i];
    const c = P[i + 1];
    const d = P[i + 2] || P[i + 1];
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([0, 1, 2, 3].map((j) =>
        0.5 * (
          2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3
        ),
      ));
    }
  }
  out.push(P[P.length - 1].slice());
  return out;
}

// Measure cumulative arc length in tile units along a sampled polyline.
function measureTiles(pts) {
  const s = new Array(pts.length).fill(0);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const avgH = (a[2] + b[2]) * 0.5;
    s[i] = s[i - 1] + dist / (avgH * PITCH);
  }
  return { pts, s, len: s[s.length - 1] };
}

// Build the foreground cylindrical sweep (runs RIGHT -> LEFT from x = 1428 to x = -220).
// Uses one C1-continuous base curve for y/h across the entire span so there is zero kink/notch
// where the right-side cylinder turn joins the main bowed sweep.
function buildFrontSegment() {
  const pts = [];
  const R = 250;         // radius of right-side cylinder turn in 1600px ref coords
  const cx = 1178;       // x where the right bend begins (cx + R = 1428 = 89.25% of 1600)
  const baseY = (x) => {
    const n = (x - 560) / 760;
    const tilt = (x - 620) * 0.056; // subtle ~3.2° diagonal tilt (upper-left -> lower-right)
    return 416 + tilt - 18 * Math.min(1.5, n * n);
  };
  const baseH = (x) => {
    const n = (x - 560) / 900;
    return 338 - 8 * n * n;
  };
  const turnSteps = 48;
  // 1) curved right turn: theta from PI/2 (back-turning edge) down to 0 (facing viewer)
  for (let i = 0; i <= turnSteps; i++) {
    const frac = i / turnSteps;
    const theta = (1 - frac) * (Math.PI / 2);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const depth = 1 - cosT;                // 1 at extreme right edge, 0 facing viewer
    const persp = 1 / (1 + depth * 0.22);  // smooth perspective taper (derivative 0 at theta=0)
    const x = cx + R * sinT;
    const y = baseY(cx) - depth * 32;
    const h = baseH(cx) * persp;
    const shade = depth * 0.14;
    pts.push([x, y, h, shade]);
  }
  // 2) flat-ish gently bowed sweep across the viewport from x=1178 past the left edge to x=-120 (full edge to edge)
  const mainSteps = 88;
  for (let i = 1; i <= mainSteps; i++) {
    const frac = i / mainSteps;
    const x = cx + (-120 - cx) * frac;
    pts.push([x, baseY(x), baseH(x), 0]);
  }
  // Compute arc length along the true 3D cylinder (so curved right tiles keep true width!)
  const s = new Array(pts.length).fill(0);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const ds = i <= turnSteps
      ? R * ((Math.PI / 2) / turnSteps)
      : Math.hypot(b[0] - a[0], b[1] - a[1]);
    const avgH = (a[2] + b[2]) * 0.5;
    s[i] = s[i - 1] + ds / (avgH * PITCH);
  }
  return { pts, s, len: s[s.length - 1] };
}

const SEG_IN = measureTiles(catmullRom(SEG_IN_CTRL, 24));
const SEG_MID = buildFrontSegment();
const SEG_OUT = measureTiles(catmullRom(SEG_OUT_CTRL, 24));

// Hidden turn gaps (in tile units) matching exact reference video overlap at t=2.40..2.67s
const G_RIGHT = 0.08;
const G_LEFT = 2.65;

const START_IN = 0;
const START_MID = SEG_IN.len + G_RIGHT;
const START_OUT = START_MID + SEG_MID.len + G_LEFT;

// Single ribbon track (the former second scroll cycle, t = 3.95 .. 8.40, before the Work grid at t=8.42).
// Uses the seamless dual-pass 3D rail: SEG_IN (behind) -> SEG_MID (front) -> SEG_OUT (diagonal behind).
const HEAD = [
  [3.95, 0.0],
  [4.15, START_MID + 1.8],
  [4.45, START_MID + 4.8],
  [5.30, START_MID + 7.4],
  [7.30, START_MID + 8.2],
  [7.60, START_MID + 12.6],
  [7.85, START_MID + 15.6],
  [8.10, START_OUT + SEG_OUT.len + TILE_COUNT - 0.5],
  [8.40, START_OUT + SEG_OUT.len + TILE_COUNT + 1.5],
];

function drawStrip(ctx, images, seg, segStart, head, goesRight, v, dpr, wrapOut = false, hover = null) {
  const { pts, s } = seg;
  const hs = v.portrait ? Math.max(v.sx, v.sy * 0.58) : v.sx;
  const yBias = v.portrait ? v.H * 0.04 : 0;

  // Collect slices grouped by tile when hover is active so lifted tiles scale around
  // their own centre and render cleanly on top of neighbouring tiles.
  const bounds = hover ? new Map() : null;
  const lifted = hover ? new Map() : null;

  const paintSlice = (img, sx0, srcW, sw, dx, top0, top1, avgH, x0, shade, padSrc) => {
    ctx.setTransform(
      (dx / sw) * dpr,
      ((top1 - top0) / sw) * dpr,
      0,
      (avgH / img.height) * dpr,
      x0 * dpr,
      top0 * dpr,
    );
    ctx.drawImage(img, sx0, 0, srcW, img.height, 0, 0, sw + padSrc, img.height);
    if (shade > 0.004) {
      ctx.fillStyle = `rgba(10,8,14,${shade.toFixed(3)})`;
      ctx.fillRect(0, 0, sw + padSrc, img.height);
    }
  };

  for (let i = 0; i < pts.length - 1; i++) {
    // Always order segment endpoints strictly left-to-right on screen
    const flip = pts[i][0] > pts[i + 1][0];
    const Lpt = flip ? pts[i + 1] : pts[i];
    const Rpt = flip ? pts[i] : pts[i + 1];
    const uLseg = head - (segStart + (flip ? s[i + 1] : s[i]));
    const uRseg = head - (segStart + (flip ? s[i] : s[i + 1]));
    const du = uRseg - uLseg;
    if (Math.abs(du) < 1e-6) continue;

    const lo = Math.min(uLseg, uRseg);
    const hi = Math.max(uLseg, uRseg);
    const kMin = Math.floor(lo);
    const kMax = Math.floor(hi);

    for (let k = kMin; k <= kMax; k++) {
      if (!wrapOut && (k < 0 || k >= TILE_COUNT)) continue;
      if (wrapOut && k < 0) continue;

      // Visible tile body inside [k, k+1] leaving symmetric gap between neighbouring tiles
      const bodyLo = Math.max(lo, k + HALF_GAP);
      const bodyHi = Math.min(hi, k + 1 - HALF_GAP);
      if (bodyHi <= bodyLo) continue;

      const idx = ((k % TILE_COUNT) + TILE_COUNT) % TILE_COUNT;
      const img = images[idx];
      if (!img?.complete || !img.width) continue;

      // Map bodyLo/bodyHi back to screen-order fraction t in [0, 1] along Lpt -> Rpt
      const tA = (bodyLo - uLseg) / du;
      const tB = (bodyHi - uLseg) / du;
      const t0 = Math.min(tA, tB);
      const t1 = Math.max(tA, tB);
      const u0 = uLseg + du * t0;
      const u1 = uLseg + du * t1;

      const x0 = (Lpt[0] + (Rpt[0] - Lpt[0]) * t0) * v.sx;
      const x1 = (Lpt[0] + (Rpt[0] - Lpt[0]) * t1) * v.sx;
      const dx = x1 - x0;
      if (dx < 0.15) continue;

      const y0 = (Lpt[1] + (Rpt[1] - Lpt[1]) * t0) * v.sy + yBias;
      const y1 = (Lpt[1] + (Rpt[1] - Lpt[1]) * t1) * v.sy + yBias;
      const h0 = (Lpt[2] + (Rpt[2] - Lpt[2]) * t0) * hs;
      const h1 = (Lpt[2] + (Rpt[2] - Lpt[2]) * t1) * hs;
      const shade = Lpt[3] + (Rpt[3] - Lpt[3]) * ((t0 + t1) * 0.5);

      const toImgFrac = (u) => {
        const local = Math.min(1, Math.max(0, (u - k - HALF_GAP) / (1 - GAP)));
        return goesRight ? 1 - local : local;
      };
      const f0 = toImgFrac(u0);
      const f1 = toImgFrac(u1);
      const sx0 = Math.min(f0, f1) * img.width;
      const sw = Math.abs(f1 - f0) * img.width;
      if (sw < 0.1) continue;

      const top0 = y0 - h0 * 0.5;
      const top1 = y1 - h1 * 0.5;
      const avgH = (h0 + h1) * 0.5;
      // Add sub-pixel bleed only on interior slice boundaries (never into gaps)
      const isRightEdge = Math.abs(Math.max(u0, u1) - (k + 1 - HALF_GAP)) < 0.002 || Math.abs(Math.min(u0, u1) - (k + HALF_GAP)) < 0.002;
      const padSrc = isRightEdge ? 0 : (0.65 / dx) * sw;
      const srcW = Math.min(sw + padSrc, img.width - sx0);

      if (bounds) {
        let b = bounds.get(idx);
        if (!b) {
          b = { k: idx, x0, x1, y0: top0, y1: top0 + avgH };
          bounds.set(idx, b);
        } else {
          if (x0 < b.x0) b.x0 = x0;
          if (x1 > b.x1) b.x1 = x1;
          if (top0 < b.y0) b.y0 = top0;
          if (top0 + avgH > b.y1) b.y1 = top0 + avgH;
        }
      }

      const hAmt = hover ? hover.amt[idx] : 0;
      if (lifted && hAmt > 0.002) {
        let arr = lifted.get(idx);
        if (!arr) { arr = []; lifted.set(idx, arr); }
        arr.push([img, sx0, srcW, sw, dx, top0, top1, avgH, x0, shade, padSrc]);
      } else {
        paintSlice(img, sx0, srcW, sw, dx, top0, top1, avgH, x0, shade, padSrc);
      }
    }
  }

  if (hover) {
    hover.bounds.length = 0;
    bounds.forEach((b) => hover.bounds.push(b));

    // Render hovered / easing tiles on top in ascending hover order so they cleanly overlap neighbours
    const sorted = [...lifted.entries()].sort((a, b) => hover.amt[a[0]] - hover.amt[b[0]]);
    for (const [idx, slices] of sorted) {
      const hAmt = hover.amt[idx];
      const b = bounds.get(idx);
      const cx = (b.x0 + b.x1) * 0.5;
      const cy = (b.y0 + b.y1) * 0.5;
      const halfW = Math.max(1, (b.x1 - b.x0) * 0.5);
      const halfH = Math.max(1, (b.y1 - b.y0) * 0.5);

      // Normalized cursor offset inside the card (-1..1) for smooth 3D tilt & magnetic float
      const cxNorm = Math.max(-1, Math.min(1, (hover.mx - cx) / halfW));
      const cyNorm = Math.max(-1, Math.min(1, (hover.my - cy) / halfH));
      const baseLiftY = (-14 + cyNorm * -10) * hAmt * v.sy;
      const shiftX = cxNorm * 7 * hAmt * v.sx;
      const sc = 1 + 0.036 * hAmt;

      // Deform each vertical slice smoothly for a liquid, weightless floating tilt
      const deformed = slices.map(([img, sx0, srcW, sw, dx, top0, top1, avgH, x0, shade, padSrc]) => {
        const ptY = (px, py, ph) => {
          const nx = (px - cx) / halfW;
          const dist = (px - hover.mx) / (halfW * 0.9);
          const wave = Math.exp(-dist * dist * 2.2) * -8 * hAmt * v.sy;
          const tiltY = nx * cxNorm * -18 * hAmt * v.sy;
          const hScale = 1 + (0.032 + nx * cxNorm * 0.026) * hAmt;
          const nh = ph * hScale;
          const centerY = py + ph * 0.5;
          const nCenterY = cy + (centerY - cy) * sc + baseLiftY + tiltY + wave;
          return { x: cx + (px - cx) * sc + shiftX, top: nCenterY - nh * 0.5, h: nh };
        };
        const p0 = ptY(x0, top0, avgH);
        const p1 = ptY(x0 + dx, top1, avgH);
        return [img, sx0, srcW, sw, p1.x - p0.x, p0.top, p1.top, (p0.h + p1.h) * 0.5, p0.x, shade, padSrc];
      });

      // Soft, weightless ambient shadow following the deformed card silhouette
      const firstS = deformed[0];
      const lastS = deformed[deformed.length - 1];
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.shadowColor = `rgba(18, 14, 26, ${(0.12 * hAmt).toFixed(3)})`;
      ctx.shadowBlur = 22 * hAmt * dpr;
      ctx.shadowOffsetX = (-cxNorm * 6) * hAmt * dpr;
      ctx.shadowOffsetY = 10 * hAmt * dpr;
      ctx.fillStyle = `rgba(18, 14, 26, ${(0.01 * hAmt).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(firstS[8] * dpr, firstS[5] * dpr);
      ctx.lineTo((lastS[8] + lastS[4]) * dpr, lastS[6] * dpr);
      ctx.lineTo((lastS[8] + lastS[4]) * dpr, (lastS[6] + lastS[7]) * dpr);
      ctx.lineTo(firstS[8] * dpr, (firstS[5] + firstS[7]) * dpr);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      for (const s of deformed) {
        paintSlice(s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[9], s[10]);
      }
    }
  }
}

export default function Ribbon() {
  const backCanvas = useRef(null);
  const frontCanvas = useRef(null);
  const images = useRef([]);
  const redraw = useRef(null);
  const hoverState = useRef({ amt: new Float32Array(TILE_COUNT), target: -1, bounds: [], mx: 0, my: 0, tx: 0, ty: 0 });

  useEffect(() => {
    images.current = TILES.map((src) => {
      const img = new Image();
      img.onload = () => redraw.current?.();
      img.src = src;
      return img;
    });
  }, []);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return undefined;

    const hs = hoverState.current;
    const onMove = (e) => {
      const { clientX: x, clientY: y } = e;
      hs.tx = x;
      hs.ty = y;
      let hit = -1;
      for (let i = hs.bounds.length - 1; i >= 0; i--) {
        const b = hs.bounds[i];
        if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) { hit = b.k; break; }
      }
      hs.target = hit;
    };
    const onLeave = () => { hs.target = -1; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    const tick = () => {
      if (!hs.bounds.length) return;
      let dirty = false;
      const dmx = hs.tx - hs.mx;
      const dmy = hs.ty - hs.my;
      if (Math.abs(dmx) > 0.25 || Math.abs(dmy) > 0.25) {
        hs.mx += dmx * 0.14;
        hs.my += dmy * 0.14;
        if (hs.target !== -1) dirty = true;
      }
      for (let i = 0; i < TILE_COUNT; i++) {
        const tgt = i === hs.target ? 1 : 0;
        const cur = hs.amt[i];
        const diff = tgt - cur;
        if (Math.abs(diff) > 0.002) {
          hs.amt[i] = cur + diff * (tgt > cur ? 0.13 : 0.09);
          dirty = true;
        } else if (cur !== tgt) {
          hs.amt[i] = tgt;
          dirty = true;
        }
      }
      if (dirty) redraw.current?.();
    };
    gsap.ticker.add(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      gsap.ticker.remove(tick);
    };
  }, []);

  useTimeline((t, v) => {
    const paint = () => {
      const backEl = backCanvas.current;
      const frontEl = frontCanvas.current;
      if (!backEl || !frontEl) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const pw = Math.round(v.W * dpr);
      const ph = Math.round(v.H * dpr);
      for (const el of [backEl, frontEl]) {
        if (el.width !== pw || el.height !== ph) {
          el.width = pw;
          el.height = ph;
        }
      }
      const backCtx = backEl.getContext('2d');
      const frontCtx = frontEl.getContext('2d');
      for (const ctx of [backCtx, frontCtx]) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, pw, ph);
      }
      if (t < 3.95 || t > 8.4) {
        hoverState.current.bounds.length = 0;
        hoverState.current.target = -1;
        return;
      }

      const head = splineKeys(HEAD, t);

      // Keep both canvases strictly ordered around .hero (z-index: 2):
      //   backCanvas (z-index: 1): incoming bottom-left arc + diagonal back spiral
      //   frontCanvas (z-index: 3): foreground cylindrical sweep
      const inAlpha = 1 - smooth(Math.min(1, Math.max(0, (head - (START_MID + 1.6)) / 1.3)));
      if (inAlpha > 0.01) {
        backCtx.globalAlpha = inAlpha;
        drawStrip(backCtx, images.current, SEG_IN, START_IN, head, true, v, dpr, false, null);
        backCtx.globalAlpha = 1;
      }
      drawStrip(backCtx, images.current, SEG_OUT, START_OUT, head, true, v, dpr, false, null);
      drawStrip(frontCtx, images.current, SEG_MID, START_MID, head, false, v, dpr, false, v.portrait ? null : hoverState.current);
    };
    redraw.current = paint;
    paint();
  });

  return (
    <>
      <canvas ref={backCanvas} className="ribbon" style={{ zIndex: 1 }} aria-hidden="true" />
      <canvas ref={frontCanvas} className="ribbon" style={{ zIndex: 3 }} aria-hidden="true" />
    </>
  );
}
