import { useEffect, useRef, useState } from 'react';

/**
 * A screen of syntax-highlighted code drawn over the hero photo during the home intro. While
 * the photo is full-bleed the code bulges out from the photo's centre like it's under a lens,
 * with a soft ripple; as the photo shrinks into place it pinches inward, follows the photo's
 * centre and fades away. Then it unmounts.
 *
 * How: the code is drawn once into an offscreen canvas, then each frame that texture is cut
 * into small tiles and each tile is drawn at its warped position and size. About a thousand
 * drawImage calls a frame, which stays at 60fps even with the CPU throttled 4×.
 *
 * Timings mirror .photo-reveal / .hero-photo-intro in src/index.css.
 */

const REVEAL_MS = 700;
const SETTLE_DELAY_MS = 650;
const SETTLE_MS = 850;
const END_MS = SETTLE_DELAY_MS + SETTLE_MS;
const TILE = 32;
const FONT_SIZE = 13;
const LINE_HEIGHT = 22;
/** The resting photo covers the right 58% of the hero, so its centre is 21% right of the middle. */
const REST_SHIFT = 0.21;

/** Decorative code: the kind of thing the projects on this site do. */
const CODE = [
  'const review = await agent.review(pullRequest, { repo, diff });',
  'def triage(call): return model.classify(call.transcript)',
  'export async function embed(chunks: string[]) {',
  '  for (const chunk of chunks) index.upsert(await embed(chunk));',
  'if (score > threshold) return { answer, sources: cite(hits) };',
  'async def listen(): text = await whisper.transcribe(audio)',
  'const route = planner.solve({ from: "Earth", to: "Mars" });',
  'while (frame < 60) render(dashboard, telemetry.next());',
  'import { classify } from "./pipeline"; // then route it',
  'return jobs.filter((j) => j.match(resume)).sort(byScore);',
  'def act(goal): return policy.step(observe(), goal)',
  'await github.comment(pr.number, summarize(review.findings));',
];
const KEYWORDS = /^(const|await|async|def|return|export|function|for|of|if|while|import|from|let|new)$/;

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

/**
 * Draws the code texture: lines fill the area, each row starting at a different offset.
 * The font is monospace, so each snippet is two fillText calls (plain text with keywords
 * blanked out, then only the keywords) instead of one call per token.
 */
function paintCode(w: number, h: number, dpr: number, colors: { keyword: string; text: string }) {
  const tex = document.createElement('canvas');
  tex.width = Math.round(w * dpr);
  tex.height = Math.round(h * dpr);
  const ctx = tex.getContext('2d');
  if (!ctx) return tex;
  ctx.scale(dpr, dpr);
  ctx.font = `${FONT_SIZE}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textBaseline = 'middle';
  const cw = ctx.measureText('0').width;

  // Split each snippet once into a plain layer and an accent layer (keywords and strings).
  const layers = CODE.map((line) => {
    let plain = '';
    let accent = '';
    for (const token of line.split(/(\s+|"[^"]*"|[(){}[\],.:;=<>])/)) {
      if (!token) continue;
      const lit = KEYWORDS.test(token) || token.startsWith('"');
      plain += lit ? ' '.repeat(token.length) : token;
      accent += lit ? token : ' '.repeat(token.length);
    }
    return { plain, accent, width: (line.length + 4) * cw };
  });

  for (let row = 0, y = LINE_HEIGHT / 2; y < h + LINE_HEIGHT; row++, y += LINE_HEIGHT) {
    let x = -((row * 137) % 260);
    let i = row * 5;
    while (x < w) {
      const { plain, accent, width } = layers[i++ % layers.length]!;
      ctx.fillStyle = colors.text;
      ctx.fillText(plain, x, y);
      ctx.fillStyle = colors.keyword;
      ctx.fillText(accent, x, y);
      x += width;
    }
  }
  return tex;
}

export function WarpCode({ play }: { play: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  const setup = useRef<{ ctx: CanvasRenderingContext2D; tex: HTMLCanvasElement; w: number; h: number; dpr: number } | null>(null);

  // Paint the code texture as soon as the canvas mounts, while the photo is still loading,
  // so the animation's first frame doesn't pay for it.
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width: w, height: h } = canvas.getBoundingClientRect();
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);
    const css = getComputedStyle(canvas);
    const tex = paintCode(w, h, dpr, {
      keyword: css.getPropertyValue('--accent').trim() || '#33f5a0',
      text: css.getPropertyValue('--subtle').trim() || '#99a3a9',
    });
    setup.current = { ctx, tex, w, h, dpr };
  }, []);

  useEffect(() => {
    if (!play || !setup.current) return;
    const { ctx, tex, w, h, dpr } = setup.current;

    const cols = Math.ceil(w / TILE);
    const rows = Math.ceil(h / TILE);
    const mesh = new Float32Array((cols + 1) * (rows + 1) * 2);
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
        const ripple = 1 + 0.18 * Math.sin(r / 48 - t / 70);
        const f = strength * falloff * ripple;
        return [x + dx * f, y + dy * f];
      };

      // Warp the mesh vertices once; each tile's edges are the average of its two corner
      // vertices on that side, so neighbouring tiles share edges exactly and text never tears.
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i <= cols; i++) {
          const [x, y] = warp(i * TILE, j * TILE);
          const k = (j * (cols + 1) + i) * 2;
          mesh[k] = x;
          mesh[k + 1] = y;
        }
      }
      const vx = (i: number, j: number) => mesh[(j * (cols + 1) + i) * 2]!;
      const vy = (i: number, j: number) => mesh[(j * (cols + 1) + i) * 2 + 1]!;

      ctx.clearRect(0, 0, w, h);
      // Stays up through most of the move, then fades as the photo lands.
      const alpha = 0.42 * reveal * (1 - settle ** 2);
      // Clear zone around the subject, so the code frames the photo instead of covering it.
      const hole = Math.min(w, h) * (0.32 - 0.1 * settle);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const left = (vx(i, j) + vx(i, j + 1)) / 2;
          const right = (vx(i + 1, j) + vx(i + 1, j + 1)) / 2;
          const top = (vy(i, j) + vy(i + 1, j)) / 2;
          const bottom = (vy(i, j + 1) + vy(i + 1, j + 1)) / 2;
          const d = Math.hypot((left + right) / 2 - cx, (top + bottom) / 2 - cy) / hole;
          const fade = clamp01(d - 0.6); // 0 inside the hole, easing to 1 just outside it
          if (fade <= 0) continue;
          ctx.globalAlpha = alpha * fade * fade * (3 - 2 * fade);
          ctx.drawImage(tex, i * TILE * dpr, j * TILE * dpr, TILE * dpr, TILE * dpr, left, top, right - left, bottom - top);
        }
      }
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [play]);

  if (done) return null;
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 hidden size-full lg:block" aria-hidden="true" />;
}
