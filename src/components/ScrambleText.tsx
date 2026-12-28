import { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * Text scramble: each letter flickers through code-style glyphs, then locks in, left to right.
 *
 * The real letters are always laid out (normal inline spans, so kerning and line breaks are
 * the same as plain text); while a letter is unresolved it's made transparent and a glyph is
 * drawn over it. Nothing shifts. Frames write to the DOM directly, so React doesn't re-render.
 * Screen readers get the plain text. Off with reduced motion.
 *
 * `start`: begin (after `delay` ms) when this turns true. Hovering replays it.
 */

const GLYPHS = '01<>/\\{}[]=+*#_;:';
/** When the first letter starts resolving, and the gap between letters (ms). */
const LEAD_MS = 220;
const PER_LETTER_MS = 45;
/** How often a scrambling letter swaps glyphs (ms). */
const FLICKER_MS = 55;

export function ScrambleText({ text, start, delay = 0 }: { text: string; start: boolean; delay?: number }) {
  const reduce = useReducedMotion();
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const glyphs = useRef<(HTMLSpanElement | null)[]>([]);
  const running = useRef(false);
  const frame = useRef(0);

  const finish = () => {
    letters.current.forEach((el) => el && (el.style.color = ''));
    glyphs.current.forEach((el) => el && (el.textContent = ''));
    running.current = false;
  };

  const run = useCallback(
    (wait: number) => {
      if (reduce || running.current) return;
      running.current = true;
      const chars = [...text];
      // Letters resolve left to right with a little jitter, so it doesn't look mechanical.
      const resolveAt = chars.map((_, i) => wait + LEAD_MS + i * PER_LETTER_MS + Math.random() * 60);
      const lastSwap = chars.map(() => -Infinity);
      const t0 = performance.now();

      const tick = (now: number) => {
        const t = now - t0;
        let pending = 0;
        chars.forEach((c, i) => {
          const letter = letters.current[i];
          const glyph = glyphs.current[i];
          if (!letter || !glyph || c === ' ') return;
          if (t >= resolveAt[i]!) {
            letter.style.color = '';
            glyph.textContent = '';
            return;
          }
          pending++;
          letter.style.color = 'transparent';
          if (now - lastSwap[i]! >= FLICKER_MS) {
            lastSwap[i] = now;
            glyph.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!;
          }
        });
        if (pending > 0) frame.current = requestAnimationFrame(tick);
        else finish();
      };
      frame.current = requestAnimationFrame(tick);
    },
    [reduce, text],
  );

  useEffect(() => {
    if (start) run(delay);
  }, [start, delay, run]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      running.current = false;
    },
    [],
  );

  return (
    <span onPointerEnter={() => run(0)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((c, i) => (
          <span
            key={i}
            ref={(el) => {
              letters.current[i] = el;
            }}
            className="relative"
          >
            {c}
            <span
              ref={(el) => {
                glyphs.current[i] = el;
              }}
              className="absolute inset-x-0 top-0 text-center text-accent"
            />
          </span>
        ))}
      </span>
    </span>
  );
}
