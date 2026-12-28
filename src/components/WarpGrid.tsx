import { useEffect, useRef, useState } from 'react';

/**
 * Accent-coloured grid drawn over the hero photo during the home intro. While the photo is
 * full-bleed it bulges out from the photo's centre with a soft ripple; as the photo shrinks
 * into place the grid pinches inward, follows the photo's centre and fades away. Then it
 * unmounts.
 *
 * Timings mirror .photo-reveal / .hero-photo-intro in src/index.css. Drawn on a canvas so it
 * costs one cheap 2D pass per frame and never touches React state while running.
 */

const REVEAL_MS = 700;
const SETTLE_DELAY_MS = 650;
const SETTLE_MS = 850;
const END_MS = SETTLE_DELAY_MS + SETTLE_MS;
const SPACING = 56;
const STEP = 12;
/** The resting photo covers the right 58% of the hero, so its centre is 21% right of the middle. */
const REST_SHIFT = 0.21;

/** CSS cubic-bezier as a function of time (Newton's method on x, then y). */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3;
  const slope = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * (1 - t) * t + 3 * (1 - b) * t ** 2;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) break;
      t -= (curve(x1, x2, t) - x) / d;
      t = Math.min(1, Math.max(0, t));
    }
    return curve(y1, y2, t);
  };
}
const easeOut = cubicBezier(0.22, 1, 0.36, 1);
const settleEase = cubicBezier(0.7, 0, 0.2, 1);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function WarpGrid({ play }: { play: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!play || !canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width: w, height: h } = canvas.getBoundingClientRect();
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);
    ctx.strokeStyle = getComputedStyle(canvas).getPropertyValue('--accent').trim() || '#34d399';
    ctx.lineWidth = 1;

    let frame = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = now - start;
      if (t >= END_MS) {
        setDone(true);
        return;
      }
      const reveal = easeOut(clamp01(t / REVEAL_MS));
      const settle = settleEase(clamp01((t - SETTLE_DELAY_MS) / SETTLE_MS));

      const cx = w * (0.5 + REST_SHIFT * settle);
      const cy = h * 0.5;
      const radius = Math.max(w, h) * (0.42 - 0.17 * settle);
      // Out: bulge (positive). Going in: pinch (negative).
      const strength = 0.5 * reveal * (1 - settle) - 0.45 * settle;

      const warp = (x: number, y: number): [number, number] => {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        const falloff = Math.exp(-((r / radius) ** 2));
        const ripple = 1 + 0.4 * Math.sin(r / 34 - t / 60);
        const f = strength * falloff * ripple;
        return [x + dx * f, y + dy * f];
      };

      ctx.clearRect(0, 0, w, h);
      // Stays up through most of the move, then fades as the photo lands.
      ctx.globalAlpha = 0.32 * reveal * (1 - settle ** 2);
      ctx.beginPath();
      // Lines are laid out from the centre so the grid is symmetric around the photo.
      const ox = (w / 2) % SPACING;
      const oy = (h / 2) % SPACING;
      for (let x = ox - SPACING; x <= w + SPACING; x += SPACING) {
        for (let y = -STEP; y <= h + STEP; y += STEP) {
          const [px, py] = warp(x, y);
          if (y === -STEP) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      for (let y = oy - SPACING; y <= h + SPACING; y += SPACING) {
        for (let x = -STEP; x <= w + STEP; x += STEP) {
          const [px, py] = warp(x, y);
          if (x === -STEP) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [play]);

  if (done) return null;
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 hidden size-full lg:block" aria-hidden="true" />;
}
