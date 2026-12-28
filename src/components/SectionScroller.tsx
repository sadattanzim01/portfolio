import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';

export type ScrollerSection = { id: string; label: string };

/** How long the rail stays up after the last scroll event. */
const IDLE_MS = 1200;
/** Scroll events this soon after mounting come from the route change, not the reader. */
const MOUNT_GRACE_MS = 300;

/**
 * Side rail of section ticks that fades in while the page scrolls and out after IDLE_MS.
 *
 * - Hidden: opacity 0 and pointer-events none, so it never blocks the content under it.
 * - Hovering or focusing it keeps it up; leaving restarts the idle timer.
 * - Active section: the one crossing the middle of the viewport (where the rail sits),
 *   or the last one at the bottom of the page. Over a .theme-invert band the rail
 *   switches palette too, so it stays readable.
 * - Labels show next to the ticks from 1440px; below that they appear on hover/focus.
 * - Hidden below the lg breakpoint.
 *
 * Each section needs a matching element id. Missing ids are skipped.
 */
export function SectionScroller({ sections }: { sections: readonly ScrollerSection[] }) {
  const [present, setPresent] = useState<ScrollerSection[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [inverted, setInverted] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const timer = useRef(0);

  /** Show the rail and (re)start the idle countdown. */
  const poke = useCallback(() => {
    setScrolling(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setScrolling(false), IDLE_MS);
  }, []);

  useEffect(() => {
    const found = sections.flatMap((s) => {
      const el = document.getElementById(s.id);
      return el ? [{ ...s, el }] : [];
    });
    setPresent(found.map(({ id, label }) => ({ id, label })));
    if (found.length === 0) return;

    const mountedAt = performance.now();
    let frame = 0;

    const compute = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      let next = found[0]!.id;
      let invert = false;
      for (const { id, el } of found) {
        const { top, bottom } = el.getBoundingClientRect();
        if (top <= mid) next = id;
        if (top <= mid && bottom > mid) invert = el.classList.contains('theme-invert');
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) next = found[found.length - 1]!.id;
      setActive(next);
      setInverted(invert);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    const onScroll = () => {
      schedule();
      if (performance.now() - mountedAt > MOUNT_GRACE_MS) poke();
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer.current);
    };
  }, [sections, poke]);

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    // Let modified clicks (new tab, etc.) behave like normal links.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    // Smooth (or instant with reduced motion) via the CSS scroll-behavior on <html>.
    el.scrollIntoView({ block: 'start' });
    el.focus({ preventScroll: true });
  };

  if (present.length === 0) return null;

  const visible = scrolling || hovered || focused;
  const expanded = hovered || focused;

  return (
    <nav
      aria-label="Sections on this page"
      data-expanded={expanded}
      className={`section-rail fixed right-5 top-1/2 z-30 -translate-y-1/2 transition-opacity duration-300 ease-out max-lg:hidden ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      } ${inverted ? 'theme-invert' : ''}`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        poke();
      }}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
          poke();
        }
      }}
    >
      <div className="rail-scrim" aria-hidden="true" />
      <ul className="relative flex flex-col items-end">
        {present.map(({ id, label }) => {
          const on = id === active;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(e) => go(e, id)}
                aria-current={on ? 'location' : undefined}
                className="group relative flex h-7 items-center pl-3"
              >
                <span
                  className={`rail-label absolute right-full mr-3 whitespace-nowrap text-xs font-medium ${
                    on ? 'text-fg' : 'text-subtle group-hover:text-muted'
                  }`}
                >
                  {label}
                </span>
                <span
                  aria-hidden="true"
                  className={`block h-0.5 w-6 origin-right rounded-full transition-[scale,background-color] duration-300 ease-out ${
                    on ? 'scale-x-100 bg-accent' : 'scale-x-50 bg-subtle group-hover:scale-x-75 group-hover:bg-muted'
                  }`}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
