import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * A tiny "electronic spider" around the cursor dot: eight thin, jointed legs that plant on an
 * invisible circuit lattice and step as the pointer moves, with small solder-point feet.
 *
 * - Only in the plain (default) cursor mode. Over links, cards, text or a view label the legs
 *   tuck in and fade, and the normal ring takes over. While the spider is out, the ring is
 *   hidden (.cursor-spider on the cursor root, see src/index.css).
 * - Drawn on one fixed canvas. The loop runs only while the pointer moves or a leg is still
 *   stepping, then stops; nothing re-renders React.
 * - Same conditions as the custom cursor: off on touch / coarse pointers and with reduced motion.
 *
 * To remove it, delete this component from Layout.tsx (and the .cursor-spider rule).
 */

const ENABLED_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/** Thigh and shin length (px). Reach is at most their sum. */
const L1 = 8;
const L2 = 9;
/** Where each foot wants to be, relative to the body. */
const REST_REACH = 12.5;
/** A foot steps once it's this far from where it wants to be. */
const STEP_AT = 7;
/** How long one step takes. Longer = a calmer, more deliberate walk. */
const STEP_MS = 150;
/** The body trails the cursor dot with this time constant (ms), so it walks rather than jumps. */
const FOLLOW_MS = 110;
/** How quickly it turns toward the direction of travel (0–1 per frame at 60fps). */
const TURN = 0.12;
/** The invisible lattice the feet plant on, like pads on a circuit board. */
const PAD = 7;
/** Leg angles from the heading (radians): four per side, front to back. */
const SPREAD = [0.5, 1.05, 1.9, 2.5];

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(ENABLED_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

/** Nearest pad to a point: the lattice, with a fixed per-cell jitter so it doesn't look gridded. */
function nearestPad(x: number, y: number): [number, number] {
  const i = Math.round(x / PAD);
  const j = Math.round(y / PAD);
  const hash = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  const jx = (hash - Math.floor(hash) - 0.5) * PAD * 0.3;
  const hash2 = Math.sin(i * 269.5 + j * 183.3) * 43758.5453;
  const jy = (hash2 - Math.floor(hash2) - 0.5) * PAD * 0.3;
  return [i * PAD + jx, j * PAD + jy];
}

type Leg = {
  angle: number; // relative to heading
  side: 1 | -1; // which way the knee bends
  group: 0 | 1; // alternating gait: a leg only steps when its group's turn
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  stepStart: number; // 0 when planted
};

function SpiderImpl() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const root = document.querySelector<HTMLElement>('.cursor-root');
    if (!canvas || !ctx || !root) return;
    root.classList.add('cursor-spider');

    let dpr = 1;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const body = { x: -100, y: -100 };
    const pointer = { x: -100, y: -100 };
    let heading = -Math.PI / 2; // facing up until the pointer moves
    let velX = 0;
    let velY = 0;
    let lastMove = 0;
    let placed = false;
    let opacity = 0;
    let color = '#68e3a8';
    let colorKey = '';
    let frame = 0;
    let lastT = 0;
    let gait: 0 | 1 = 0;

    const legs: Leg[] = [];
    for (const side of [1, -1] as const) {
      SPREAD.forEach((a, k) => {
        legs.push({
          angle: a * side,
          side,
          group: ((k + (side === 1 ? 0 : 1)) % 2) as 0 | 1,
          x: 0,
          y: 0,
          fromX: 0,
          fromY: 0,
          toX: 0,
          toY: 0,
          stepStart: 0,
        });
      });
    }

    const ideal = (leg: Leg): [number, number] => {
      const a = heading + leg.angle;
      // Lead a little in the direction of travel (capped), so feet land just ahead of the body.
      const speed = Math.hypot(velX, velY) || 1;
      const lead = Math.min(speed * 40, 3.5) / speed;
      return [body.x + Math.cos(a) * REST_REACH + velX * lead, body.y + Math.sin(a) * REST_REACH + velY * lead];
    };

    const plantAll = () => {
      for (const leg of legs) {
        const [ix, iy] = ideal(leg);
        [leg.x, leg.y] = nearestPad(ix, iy);
        leg.stepStart = 0;
      }
    };

    const wanted = () => {
      const mode = root.dataset.mode ?? 'default';
      return root.dataset.visible === 'true' && mode === 'default' ? 1 : 0;
    };

    const refreshColor = () => {
      // The cursor root switches to the inverted palette over .theme-invert bands.
      const key = `${document.documentElement.className}|${root.className}`;
      if (key === colorKey) return;
      colorKey = key;
      color = getComputedStyle(root).getPropertyValue('--accent').trim() || color;
    };

    const tick = (now: number) => {
      frame = 0;
      const dt = lastT ? Math.min(now - lastT, 50) : 16;
      lastT = now;

      opacity += (wanted() - opacity) * Math.min(1, dt / 90);
      refreshColor();

      // The body walks after the cursor dot instead of being locked to it.
      const k = 1 - Math.exp(-dt / FOLLOW_MS);
      const mx = (pointer.x - body.x) * k;
      const my = (pointer.y - body.y) * k;
      body.x += mx;
      body.y += my;
      if (Math.hypot(mx, my) > 0.05) {
        const target = Math.atan2(my, mx);
        const diff = Math.atan2(Math.sin(target - heading), Math.cos(target - heading));
        heading += diff * Math.min(1, TURN * (dt / 16));
        velX = velX * 0.6 + mx * 0.4;
        velY = velY * 0.6 + my * 0.4;
      }

      // Feet step in alternating groups (like a real spider's gait), one group at a time.
      const stepping = legs.some((l) => l.stepStart);
      if (!stepping) gait = gait === 0 ? 1 : 0;
      for (const leg of legs) {
        if (leg.stepStart) {
          const p = Math.min(1, (now - leg.stepStart) / STEP_MS);
          const e = 1 - (1 - p) ** 3;
          leg.x = leg.fromX + (leg.toX - leg.fromX) * e;
          leg.y = leg.fromY + (leg.toY - leg.fromY) * e;
          if (p >= 1) leg.stepStart = 0;
          continue;
        }
        const [ix, iy] = ideal(leg);
        const far = Math.hypot(leg.x - ix, leg.y - iy);
        // Once the pointer stops, feet re-plant into an even stance.
        const idle = now - lastMove > 100;
        if (idle && far > 2.5 && leg.group === gait) {
          leg.fromX = leg.x;
          leg.fromY = leg.y;
          [leg.toX, leg.toY] = nearestPad(ix, iy);
          leg.stepStart = now;
          continue;
        }
        const tooFar = Math.hypot(leg.x - body.x, leg.y - body.y) > L1 + L2 - 0.5;
        // Normally only the current gait group steps; a foot left well behind steps anyway.
        if ((far > STEP_AT && leg.group === gait) || far > STEP_AT * 1.6 || tooFar) {
          leg.fromX = leg.x;
          leg.fromY = leg.y;
          [leg.toX, leg.toY] = nearestPad(ix, iy);
          leg.stepStart = now;
        }
      }
      velX *= 0.85;
      velY *= 0.85;

      // A leg can't stretch past its length: on fast moves its foot slides along behind.
      const maxReach = L1 + L2 - 0.5;
      for (const leg of legs) {
        const dx = leg.x - body.x;
        const dy = leg.y - body.y;
        const d = Math.hypot(dx, dy);
        if (d > maxReach) {
          leg.x = body.x + (dx / d) * maxReach;
          leg.y = body.y + (dy / d) * maxReach;
          if (leg.stepStart) {
            leg.fromX = leg.x;
            leg.fromY = leg.y;
          }
        }
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (opacity > 0.01) {
        ctx.globalAlpha = opacity;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // Tuck legs toward the body as the spider fades out.
        const tuck = 0.35 + 0.65 * opacity;
        ctx.beginPath();
        for (const leg of legs) {
          const fx = body.x + (leg.x - body.x) * tuck;
          const fy = body.y + (leg.y - body.y) * tuck;
          const dx = fx - body.x;
          const dy = fy - body.y;
          const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.01) || 0.01;
          // Two-segment IK: the knee sits where the thigh and shin meet, bent outward.
          const along = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
          const up = Math.sqrt(Math.max(0, L1 * L1 - along * along)) * leg.side;
          const ux = dx / d;
          const uy = dy / d;
          const kx = body.x + ux * along - uy * up;
          const ky = body.y + uy * along + ux * up;
          ctx.moveTo(body.x, body.y);
          ctx.lineTo(kx, ky);
          ctx.lineTo(fx, fy);
        }
        ctx.stroke();
        // Body: a small accent core, now that it trails the cursor dot.
        ctx.beginPath();
        ctx.arc(body.x, body.y, 2.2 * tuck, 0, Math.PI * 2);
        ctx.fill();
        // Feet: tiny solder points.
        ctx.beginPath();
        for (const leg of legs) {
          const fx = body.x + (leg.x - body.x) * tuck;
          const fy = body.y + (leg.y - body.y) * tuck;
          ctx.moveTo(fx + 1.2, fy);
          ctx.arc(fx, fy, 1.2, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      const moving = now - lastMove < 260 || Math.hypot(pointer.x - body.x, pointer.y - body.y) > 0.3;
      const settling = legs.some((l) => l.stepStart) || Math.abs(opacity - wanted()) > 0.01;
      if (moving || settling) frame = requestAnimationFrame(tick);
      else lastT = 0;
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const jump = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      // First move, or a big jump (e.g. coming back into the window): appear in place.
      if (!placed || jump > 240) {
        placed = true;
        body.x = pointer.x;
        body.y = pointer.y;
        plantAll();
      }
      lastMove = performance.now();
      wake();
    };

    // Mode / visibility changes (hovering a link, leaving the window) need a frame to fade.
    const modeObserver = new MutationObserver(wake);
    modeObserver.observe(root, { attributes: true, attributeFilter: ['data-mode', 'data-visible', 'class'] });

    window.addEventListener('pointermove', onMove, { passive: true });
    // Resizing a canvas clears it, so draw again afterwards.
    const onResize = () => {
      size();
      wake();
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      modeObserver.disconnect();
      cancelAnimationFrame(frame);
      root.classList.remove('cursor-spider');
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-spider-canvas" aria-hidden="true" />;
}

export function CursorSpider() {
  const enabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(ENABLED_QUERY).matches,
    () => false,
  );
  return enabled ? <SpiderImpl /> : null;
}
