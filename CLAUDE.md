# Portfolio — project guide

Personal portfolio for Sadat Tanzim. Fully static SPA: Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion + React Router 7. Deployed on Vercel at https://sadattanzim.vercel.app (primary, `vercel.json`); also mirrored on Cloudflare Workers at https://portfolio.sadattanzim06.workers.dev (`wrangler.jsonc`). Both auto-deploy on push to `main`.

## Hard rules

- **No runtime external calls.** No APIs, CDNs, Google Fonts, analytics, or embeds fetched at runtime. Fonts are bundled from `@fontsource-variable/*`. Outbound *links* are fine.
- **No backend, no paid services.**
- **Minimal, pinned dependencies.** `.npmrc` has `save-exact=true`; always commit `package-lock.json`. Ask before adding a dependency.
- **Content lives only in `src/content/`.** Components never hard-code personal data.
- `npm run build` (typecheck + build) must pass before committing.

## Structure

```
public/
  resume.pdf        Linked from header, footer, home, about, contact
  images/projects/  Project card + detail images (16:9)
  _redirects        Cloudflare SPA fallback: /*  /index.html  200
  _headers          Security headers + immutable caching for /assets/*
  og/               Link-preview images (1200×630 PNG), generated
  favicon-48.png, favicon-96.png, apple-touch-icon.png   Tab + home-screen icons from the portrait (scripts/generate-og.py --icons)
build/
  seo.ts            Vite plugin: per-route HTML with meta tags, inlined CSS, robots.txt, sitemap.xml
assets/
  screenshots/      Original project screenshots (<slug>.png/.webp), not published
scripts/
  generate-project-images.py  Frames screenshots (or draws placeholders) → 1600w + 800w WebP (needs Chrome + cwebp)
  generate-og.py              Link-preview PNGs + PNG icons (needs Chrome)
src/
  content/          ← EDIT THESE to change the site
    types.ts        Types for all content (Project, Experience, Certification, ...)
    site.ts         Name, headline, status pill, about paragraphs, education, skills
    projects.ts     Projects (each gets /projects/<slug>)
    experience.ts   Work / team / leadership roles
    certifications.ts  Empty → page shows an empty state
    socials.ts      LinkedIn, GitHub, email addresses
  components/       Header, Footer, Layout (page transitions), ProjectCard, Reveal, icons, ...
  pages/            One file per route
  lib/
    content.ts      Sorted views of content + getProject(); dev-time slug validation
    theme.ts        Light/dark toggle (keep in sync with the inline script in index.html)
    motion.ts       Shared animation presets
    format.ts       Date formatting ("2026-08" → "Aug 2026")
    nav.ts          Nav items
    meta.ts         Per-route title/description/OG image (used by the client and build/seo.ts)
    images.ts       srcset/sizes helpers for project images
    sections.ts     Active-section tracking for the header
  App.tsx           Routes
  index.css         Tailwind + theme tokens
```

## Adding content

Dates are `"YYYY-MM"` strings. Lists are sorted newest-first automatically, so order in the file doesn't matter.

### A project — `src/content/projects.ts`

```ts
{
  slug: 'my-project',            // URL: /projects/my-project (lowercase-hyphenated, unique)
  title: 'My Project',
  type: 'hackathon',             // 'personal' | 'hackathon' (drives the filter)
  tagline: 'One-line summary for the card.',
  image: { src: '/images/projects/my-project.png', alt: 'What the image shows' },
  problem: ['What was wrong or missing (1–2 short paragraphs).'],
  approach: ['What you built and how', 'One step per bullet'],
  result: ['Outcome, with numbers if you have them'],
  tech: ['React', 'Python'],     // first 5 show on the card, all on the detail page
  date: '2026-10',
  context: 'Capstone',           // optional small label, e.g. 'Capstone', 'Course project'
  event: 'IBM Z × UNSA Hackathon 2026', // optional, hackathons
  award: '1st place overall',    // optional
  role: 'Backend lead',          // optional
  links: { repo: 'https://github.com/...', live: 'https://...', devpost: 'https://devpost.com/...' },
  featured: 2,                   // optional: home-page position (1 = large lead card, then 2, 3)
  status: 'in-progress',         // optional: "In progress" badge; leave result: [] until it ships
},
```

**Images:**
1. Save the screenshot as `assets/screenshots/<slug>.png` (or .jpg/.webp; any size or aspect ratio).
2. Run `python3 scripts/generate-project-images.py <slug>`. It frames the screenshot in a window on a branded 16:9 canvas and writes `public/images/projects/<slug>.webp` (1600w) and `<slug>-800.webp`.
3. Point the project at them: `image: { src: '/images/projects/<slug>.webp', small: '/images/projects/<slug>-800.webp', alt: '...' }`.
4. Run `python3 scripts/generate-og.py` for the link-preview image. The build warns if it's missing.

Per-project framing (window title, a caption for very wide screenshots, right-side crop) is set in `FRAMES` at the top of the script. With no screenshot, the script uses a drawn placeholder from `PLACEHOLDERS` (SnapRAG has one). Avoid SVG for `src`: browsers rasterize SVG images on the main thread, which caused scroll jank.

### An experience entry — `src/content/experience.ts`

```ts
{
  company: 'Company',
  role: 'Software Engineering Intern',
  location: 'Toronto, ON',
  start: '2027-01',
  end: 'present',                // or '2027-04'
  highlights: ['...'],
  tech: ['...'],                 // optional
  url: 'https://company.com',    // optional
},
```

Roles with `end: 'present'` also appear in the "Currently" card on the home page.

### A certification — `src/content/certifications.ts`

```ts
{ name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: '2026-10', credentialUrl: 'https://...' },
```

### Other edits

- **Hero photo:** one per theme in `site.heroImage` (`public/images/hero.webp` dark, `hero-light.webp` light, each with a `-600` version, cropped from `assets/hero-source.jpg` / `assets/hero-light-source.jpg` with `cwebp -crop 200 0 952 863`). Only the current theme's photo is loaded eagerly. Shown from 1024px up; on phones it's too faint behind the text. Its fade is `.hero-photo` in `src/index.css`.
- **Resume:** replace `public/resume.pdf` (keep the filename, or update `site.resume`).
- **Headline / bio / skills:** `src/content/site.ts`. Current roles in the hero come from experience entries with `end: 'present'`.
- **Accent color:** `--accent` (and `--accent-soft`) in both palette blocks in `src/index.css`. Use a darker shade in the light palette so it keeps contrast.
- **New page:** add `src/pages/X.tsx`, a route in `src/App.tsx`, and an entry in `src/lib/nav.ts`.

## Design system

Primitives live in `src/components/ui.tsx` (`Badge`, `TextLink`, `SectionHeading`, `ProjectImage`, `ICON`) and the `@layer components` block of `src/index.css`. Compose these instead of restyling.

- **Type scale (sans only):** `.text-display` (hero name), `.text-title` (page h1), `.text-heading` (section h2), `.text-lead` (intro paragraphs), `.label` (small sentence-case metadata). No mono, no italics, no uppercase-tracked eyebrows. Headings wrap with `text-wrap: balance`; large ones carry a small negative left margin for optical alignment.
- **Numbers:** dates, counts, years and step numbers use `tabular-nums`.
- **Buttons:** `.btn` plus `.btn-primary` (accent; one main action per view) or `.btn-secondary`. Add `.btn-lg` for hero and section CTAs. Icon-side padding is trimmed automatically, and buttons scale down slightly on press.
- **Icons:** one set (`components/icons.tsx`). Sizes are `ICON.sm` 14 (inline with small text), `ICON.md` 16 (buttons, body), `ICON.lg` 18 (standalone controls). → means an internal page, ↗ means an external site.
- **Radii:** `rounded-card` 20px (cards, panels, images), `rounded-control` 12px, `rounded-chip` 6px (tags). When nesting, **inner radius = outer radius − padding**. Example: an image in a card with 12px padding gets 8px.
- **Elevation = lightness (dark palettes):** things in front are lighter. The order is `bg` (page, darkest) < `surface` (insets: tags, filter track) < `elevated` (cards) < `overlay` (pop-ups: the open mobile menu, badges floating on images; lightest, with `border-overlay-line`). In dark mode, `.btn-secondary` is a 7% `fg` tint, so it's always one step lighter than what it sits on. Use `bg-overlay` for any new menu, popover, toast or tooltip.
- **Surfaces:** `.card` (border, elevated background, palette shadow). Hover feedback: green accent border, a 4px lift, and `shadow-card-hover`.
- **Badges:** only for information a reader needs: In progress, Hackathon (plus event), or `context` such as Capstone. Nothing is labelled "Personal".
- **Headlines:** specific, not generic ("AI agents, LLM pipelines, and full-stack apps", not "Things I've built"). Don't add a label above a page title that repeats the nav.
- **Images:** `ProjectImage` shows a shimmer until the image decodes, then fades it in. Project images are Sadat's own screenshots, framed by `scripts/generate-project-images.py`. Don't replace them with anything that isn't from the actual project.
- **Spacing:** sections use `py-24 sm:py-32`. Related items within a group use 8–16px; separate groups use 32px or more.
- **One hue per palette:** every gray in a palette shares a single hue (Paper 80°, Night and Ice 230°, Forest 170°). Derive new grays from that hue rather than picking a stock gray.
- **Shadows are tinted and layered:** card shadows stack a contact, short and ambient shadow, and use the palette's `--shadow-tint` (warm brown on Paper, cool slate on Ice, deep blue-black on Night, deep green on Forest), never neutral black/gray. Primary buttons cast an accent-colored shadow.
- **Gradients are eased:** glows use a multi-stop "scrim" falloff (see `.bg-glow` and `.spotlight`), not a two-stop linear fade, so there's no visible edge or banding.
- **Metrics stand out:** wrap bullet text in `<Highlight text={...} />` so numbers ("30%", "60 FPS", "3.3 seconds") render bold in the foreground color.
- **Text on color is tinted:** text on the accent uses `--accent-fg`, a white or ink carrying the accent's hue (`#edfbf3` on Paper and Ice), never pure white or black.
- **Headings:** `h1`–`h3` default to line-height 1.25 (the display, title and heading classes go tighter). Leave more space above a heading than below it.
- **Alignment:** long text is left-aligned (never centered). Rows that mix text sizes align on the baseline (`items-baseline`, or `items-baseline-last` for a link beside a heading block). Numbers in columns (dates, counts) are right-aligned.
- **Spacing:** the gap between a small label and what it labels is about the label's own text height (`mt-3`). Buttons and pills have about twice as much padding on the sides as on top; a button's text is about half its height.
- **Sentence case** everywhere, including tags and skill groups ("Prompt engineering", "Databases & tools"); only proper nouns and job titles are capitalized.
- **Buttons say what they do:** "View resume", not "Resume".
- **Small text is never thin:** anything at `text-xs` (12px) is at least `font-medium`. Nothing smaller than 12px.
- **Quotes:** visible copy uses typographic quotes and apostrophes (’ “ ”), never straight ' ". Opening quotes hang into the margin (`hanging-punctuation`).
- **Code:** code uses a font with a slashed zero (`font-variant-numeric: slashed-zero`; Menlo in generated images).
- **Buttons:** primary and secondary are exactly the same height (the primary has a transparent border). Button rows must fit on one line down to 320px; `.btn-lg` only applies from 640px up, and long labels get a short form on the narrowest phones.
- **Fade overlapping things as a group:** swap whole sets (e.g. the Projects grid on filter change), not individual overlapping items; `AnimatePresence mode="wait"` for swaps.
- **Viewport height:** use `svh` (not `vh`/`dvh`) for anything full-screen, so mobile browser bars don't make it jump.
- **Copy:** calls to action are direct and time-bound ("Contact me today"), without promising anything that isn't true.
- **Motion = feedback:** (plus the home intro and parallax, which Sadat asked for) hover nudges on arrows, press scale on buttons, "Copied" confirmation, filter re-layout, image fade-in. No looping or decorative animation.

## Theming

Dark-first with a light toggle (circular reveal via the View Transitions API, saved in `localStorage`). There are four palettes in `src/index.css`, each with its own character:
- **Night** (dark mode) follows **60-30-10**:
  - 60% cool near-black (`#06090b`) for the page, cards and pop-ups.
  - 30% ice white (`#eaf5fb`) for text and the Ice bands.
  - 10% aurora green (`#68e3a8`, muted rather than neon) for primary buttons, links, active states, ticks and glows.
  
  Cards have a top highlight and glow on hover. Keep accent use small: don't fill large areas with aurora green.
- **Ice**: cool white with a deep aurora accent (`#00744f`), used for the `theme-invert` bands in dark mode.
- **Paper** (light mode): warm paper, deep emerald, cards that lift on soft shadows, and a warm sunrise glow behind the hero.
- **Forest**: deep green ink, used for the `theme-invert` bands in light mode.

Cards use `.card` / `shadow-card` and `hover:shadow-card-hover`, and the hero glow uses `.bg-glow`; all follow the palette. Colors are CSS variables (`bg`, `surface`, `elevated`, `overlay`, `overlay-line`, `fg`, `muted`, `subtle`, `line`, `accent`), exposed as Tailwind utilities (`bg-bg`, `text-muted`, `border-line`, ...). Always use these tokens, never raw colors, so both themes work.

Add `theme-invert` (with `bg-bg text-fg`) to any element to render it in the opposite palette. This creates the contrast bands on the home page. Don't use Tailwind's `invert` class for this; it's a CSS filter.

## SEO, meta and performance

- **Site URL:** `site.url` in `src/content/site.ts`. Update it when the custom domain goes live.
- **Titles and descriptions** for every route live in `src/lib/meta.ts`. A new static page needs an entry in its `STATIC` map. Project pages are automatic.
- **Build output:** `build/seo.ts` writes `dist/<route>.html` with the right `<title>`, description, canonical URL, Open Graph/Twitter tags, JSON-LD (home) and LCP image preload. It also writes `robots.txt` and `sitemap.xml`. Don't add a `/* /index.html 200` rule to `_redirects` (see README).
- **Client side:** `Layout` calls `applyMeta()` on every navigation. Unknown routes get `noindex`.
- **Budgets (last audit):** Lighthouse mobile 96–97 performance and 100 accessibility / best practices / SEO; desktop 100 across the board. Keep:
  - CSS inlined, which the plugin does
  - the body font preloaded
  - above-the-fold images eager, the first with `fetchPriority="high"`
  - everything else lazy
- **Accessibility conventions:**
  - `text-subtle` / `text-muted` meet 4.5:1 in both themes. Don't use opacity to dim text.
  - Heading levels must not skip (`ProjectCard` has a `headingLevel` prop).
  - Standalone links need a tap target of 24px or more (use `py-1.5 -my-1.5`).
  - Every interactive element must show a focus ring.

## Motion

- **Route transitions** (`Layout.tsx`, timings in `lib/motion.ts`): the old page fades out in 150ms, the new one fades and slides in over 300ms. The first load skips the page fade so content paints immediately. Keep the total under 500ms.
- **Home intro** (first load only, ≥1024px, motion allowed): the hero photo opens full-bleed across the hero with `.photo-reveal` while `WarpCode.tsx` draws a screen of syntax-highlighted code that bulges and ripples out from it like a lens. The photo then shrinks into the right 58% (`.hero-photo-intro`) while the code pinches in and settles into a faint, flat layer at the back of the hero (`REST_ALPHA` in `WarpCode.tsx`, faded toward the bottom by `.hero-code`; it also shows there when the intro doesn't play), and the text fades up (`.hero-text-intro`). About 1.9s in all, 60fps at 4× CPU throttle. It waits for the photo to load and is skipped if that takes over 0.6s. It's the one deliberate exception to "content paints immediately". Logic is at the top of `Home.tsx`; the timeline is in the comment above `.hero-photo-intro` in `src/index.css`, and `WarpCode.tsx` mirrors it.
- **Name scramble** (`ScrambleText.tsx`, hero h1): the letters flicker through code glyphs in the accent colour and lock in left to right (~0.7s), timed to land as the name fades in; hovering the name replays it. The real letters keep their layout, so nothing shifts. Screen readers get plain text; off with reduced motion.
- **`.photo-reveal`:** reusable inside-out image entrance (scale 0.94→1, clip opening from the centre, fade, 750ms). Put it on an `overflow-hidden` wrapper around an `<img>`. It's off with reduced motion.
- **Parallax** (scroll-linked, off with reduced motion): as the home hero scrolls away, the photo drifts down 30% of the hero height, the glow 220px, and the text moves 70px up (`Home.tsx`). `<ProjectImage parallax>` draws the image 10% larger and shifts it ±4% inside its frame as the frame crosses the viewport. It's used on project cards and the project-page hero. Keep it subtle; don't add it to text blocks or UI.
- **Scroll reveals:** wrap blocks in `<Reveal>` or `<RevealGroup>` + `<RevealItem>`. They fire once, slightly before the element is fully visible.
- **Header** (`Header.tsx`): fixed, with a spacer so shrinking (64 → 52px) never shifts content. When compact, it shows a scroll progress line and the active section label.
- **Active section:** register a section with `const ref = useSection('Label')` from `lib/sections.ts` and attach `ref` to its element. The header shows the label of the section under it. Registered today: Home (Intro, Selected work, Experience, Contact), About, each Experience role, and project detail pages.
- **Section scroller** (`SectionScroller.tsx`, styles in `src/index.css`): a tick rail on the right of the home page. It fades in while scrolling and out 1.2s after scrolling stops; hidden, it ignores the pointer. Hover or focus keeps it up. The active tick is the section in the middle of the viewport. Labels are always shown from 1440px and on hover/focus below that. Hidden below `lg`. Sections are listed in `HOME_SECTIONS` (`lib/nav.ts`); to add one, add `{ id, label }` there and the same `id` (plus `tabIndex={-1}` and `outline-none`) on the section.
- **Smooth scrolling:** CSS `scroll-behavior: smooth` (reduced-motion aware) applies to in-page jumps. Route changes jump to the top instantly. Wheel scrolling is intentionally not hijacked.
- Everything respects `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">` and the CSS media query.

## Custom cursor

`src/components/Cursor.tsx` (styles at the bottom of `src/index.css`) is mounted once in `Layout`, outside the page transition. It uses motion values and direct DOM writes only, so moving the pointer never re-renders React. It turns itself off on touch/coarse pointers and with `prefers-reduced-motion`; the native cursor is used there.

Control it from markup:

| Attribute | Effect |
|---|---|
| (none) on `a`, `button`, `[role=tab]` | Ring grows and inverts what's beneath it |
| `data-cursor="card"` | Slightly larger green accent ring, no label. Used on project cards and the Next-project link |
| `data-cursor="view"` | Accent disc with a label; `data-cursor-label="Open"` changes the text (default "View"). Currently unused |
| `data-cursor="text"` (automatic on `<p>`) | Text caret sized to the element's line height |
| `data-magnetic` / `data-magnetic="0.45"` | Element leans toward the pointer (strength defaults to 0.3); use on primary buttons and icon links |

Priority when nested: `view` > `card` > interactive > text.

**Cursor spider** (`src/components/CursorSpider.tsx`, mounted after `<Cursor />` in `Layout`): a tiny aurora-green spider that walks after the cursor dot (it trails slightly, `FOLLOW_MS`; steps take `STEP_MS`). Its eight jointed legs plant on an invisible lattice. It only shows in the plain cursor mode; there the trailing ring is hidden (`.cursor-spider` rule in `src/index.css`). Over links, cards and text the legs tuck away and the normal ring returns. It has the same on/off conditions as the cursor, and its canvas loop runs only while the pointer moves or a leg is stepping. To revert, remove `<CursorSpider />` from `Layout.tsx`, or `git revert` its commit.

## Commands

```bash
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build → dist/
npm run preview    # serve dist/ at http://localhost:4173
```
