import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { site } from '../content/site';
import { emails } from '../content/socials';
import { Container } from '../components/Container';
import { ExternalLink } from '../components/ExternalLink';
import { ArrowRightIcon, ResumeIcon } from '../components/icons';
import { ProjectCard } from '../components/ProjectCard';
import { ScrambleText } from '../components/ScrambleText';
import { SectionScroller } from '../components/SectionScroller';
import { WarpCode } from '../components/WarpCode';
import { Reveal, RevealGroup, RevealItem } from '../components/Reveal';
import { ICON, SectionHeading, TextLink } from '../components/ui';
import { experience, featuredProjects, projects } from '../lib/content';
import { formatRange } from '../lib/format';
import { ease, fadeUp, stagger } from '../lib/motion';
import { HOME_SECTIONS } from '../lib/nav';
import { useSection } from '../lib/sections';

/** The hero intro (full-bleed photo + warped code → photo settles right → text in) plays once per page load. */
let introPlayed = false;
/** The photo only shows from lg up, so the intro only plays there. */
function canPlayIntro() {
  return (
    !introPlayed &&
    window.matchMedia('(min-width: 64rem)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function Home() {
  const [intro] = useState(canPlayIntro);
  // 'wait' holds the photo animation until the image has loaded; if that takes too long
  // the intro is skipped, so the photo never fills the hero over visible text.
  const [photo, setPhoto] = useState<'wait' | 'play' | 'skip'>(intro ? 'wait' : 'skip');
  // One photo per theme; only the one for the current theme is displayed (and loaded eagerly).
  const [startDark] = useState(() => document.documentElement.classList.contains('dark'));
  const photoRefs = useRef<(HTMLImageElement | null)[]>([]);
  const photoReady = () => setPhoto((s) => (s === 'wait' ? 'play' : s));
  /** A hidden (display: none) image has no offsetParent. */
  const onPhotoLoad = (img: HTMLImageElement) => img.offsetParent && photoReady();
  useEffect(() => {
    introPlayed = true;
    if (!intro) return;
    if (photoRefs.current.some((img) => img?.complete && img.offsetParent)) photoReady();
    const timer = window.setTimeout(() => setPhoto((s) => (s === 'wait' ? 'skip' : s)), 600);
    return () => window.clearTimeout(timer);
  }, [intro]);
  // Intro classes for the photo and the text (see .hero-photo-intro / .hero-text-intro in index.css).
  const introClass = (name: string) => (photo === 'skip' ? '' : `${name} ${photo === 'wait' ? 'is-waiting' : ''}`);
  const current = experience.filter((e) => e.end === 'present');
  const [lead, ...rest] = featuredProjects;
  const introRef = useSection<HTMLElement>('Intro');
  const workRef = useSection<HTMLElement>('Selected work');
  const experienceRef = useSection<HTMLElement>('Experience');
  const contactRef = useSection<HTMLElement>('Contact');

  // Hero parallax while it scrolls away: the photo lags behind (drifts down), the glow lags
  // more, and the text moves slightly ahead. Layers move at different speeds, so it reads as depth.
  const reduce = useReducedMotion();
  const { scrollYProgress: heroOut } = useScroll({ target: introRef, offset: ['start start', 'end start'] });
  const photoY = useTransform(heroOut, [0, 1], ['0%', '30%']);
  const glowY = useTransform(heroOut, [0, 1], [0, 220]);
  const textY = useTransform(heroOut, [0, 1], [0, -70]);
  const depth = <T,>(value: T) => (reduce ? undefined : { y: value });

  return (
    <>
      {/* Hero */}
      <section ref={introRef} id="about" tabIndex={-1} className="relative overflow-hidden outline-none">
        <motion.div className="pointer-events-none absolute inset-0" style={depth(photoY)} aria-hidden="true">
          <div className={`hero-photo absolute inset-y-0 right-0 hidden w-[58%] lg:block ${introClass('hero-photo-intro')}`}>
            <div className={`size-full overflow-hidden ${photo !== 'skip' ? 'photo-reveal' : ''}`}>
              {(['dark', 'light'] as const).map((theme, i) => {
                const isCurrent = (theme === 'dark') === startDark;
                const img = site.heroImage[theme];
                return (
                  <img
                    key={theme}
                    ref={(el) => {
                      photoRefs.current[i] = el;
                    }}
                    onLoad={(e) => onPhotoLoad(e.currentTarget)}
                    src={img.src}
                    srcSet={`${img.small} 600w, ${img.src} ${site.heroImage.width}w`}
                    sizes="58vw"
                    alt=""
                    loading={isCurrent ? 'eager' : 'lazy'}
                    fetchPriority={isCurrent ? 'high' : 'auto'}
                    decoding="async"
                    className={`size-full object-cover object-[60%_40%] ${theme === 'dark' ? 'hidden dark:block' : 'dark:hidden'}`}
                  />
                );
              })}
            </div>
          </div>
        </motion.div>
        <WarpCode intro={photo !== 'skip'} play={photo === 'play'} />
        <motion.div
          className="bg-glow pointer-events-none absolute -top-56 left-1/2 h-[640px] w-[1100px] -translate-x-1/2"
          style={depth(glowY)}
          aria-hidden="true"
        />
        <Container className="relative flex flex-col justify-center pb-24 pt-16 sm:pb-32 sm:pt-24 lg:min-h-[min(820px,calc(100svh-4rem))] lg:pb-24">
          <motion.div initial="hidden" animate="show" variants={stagger(0.05)} style={depth(textY)} className={`lg:max-w-[58%] ${introClass('hero-text-intro')}`}>
            <motion.p variants={fadeUp} className="label">
              {site.role} · {site.location}
            </motion.p>
            <motion.h1 variants={fadeUp} className="text-display mt-4">
              {/* With the intro, the scramble lines up with the name fading in (.hero-text-intro). */}
              <ScrambleText text={site.name} start={photo !== 'wait'} delay={photo === 'play' ? 1150 : 0} />
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lead mt-6 max-w-xl sm:text-2xl">
              {site.headline}
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-4">
              <Link to="/projects" data-magnetic className="btn btn-primary btn-lg group">
                View projects
                <ArrowRightIcon size={ICON.md} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <ExternalLink href={site.resume} className="btn btn-secondary btn-lg">
                <ResumeIcon size={ICON.md} /> View resume
              </ExternalLink>
              <a href={`mailto:${emails[0]!.address}`} className="link-underline py-2 text-sm font-medium text-muted transition-colors hover:text-fg sm:ml-2">
                {emails[0]!.address}
              </a>
            </motion.div>

          {current.length > 0 && (
            <motion.aside
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease }}
              className="card mt-12 max-w-md bg-elevated/85 p-6 backdrop-blur"
              aria-labelledby="currently-heading"
            >
              <h2 id="currently-heading" className="label">
                Currently
              </h2>
              <ul className="mt-3 space-y-4">
                {current.map((e) => (
                  <li key={e.company} className="flex gap-3">
                    <span className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    <div>
                      <p className="font-medium leading-snug">{e.role}</p>
                      <p className="text-sm text-muted">{e.company}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.aside>
          )}
          </motion.div>
        </Container>
      </section>

      {/* Selected work: inverted band (Ice in dark mode, Forest in light mode) */}
      {lead && (
        <section ref={workRef} id="projects" tabIndex={-1} className="outline-none theme-invert bg-bg py-24 text-fg sm:py-32" aria-labelledby="work-heading">
          <Container>
            <Reveal>
              <SectionHeading
                id="work-heading"
                title="AI tools and full-stack apps I’ve shipped"
                description={`${projects.length} projects, from an AI code reviewer to an interplanetary route planner.`}
                action={<TextLink to="/projects">All projects</TextLink>}
              />
            </Reveal>
            <Reveal className="mt-12">
              <ProjectCard project={lead} variant="feature" />
            </Reveal>
            {rest.length > 0 && (
              <RevealGroup className="mt-6 grid gap-6 md:grid-cols-2">
                {rest.map((p) => (
                  <RevealItem key={p.slug}>
                    <ProjectCard project={p} />
                  </RevealItem>
                ))}
              </RevealGroup>
            )}
          </Container>
        </section>
      )}

      {/* Experience snapshot */}
      <section ref={experienceRef} id="experience" tabIndex={-1} className="outline-none py-24 sm:py-32" aria-labelledby="experience-heading">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <Reveal className="space-y-6">
            <SectionHeading id="experience-heading" title="Machine learning, embedded systems, and the web" />
            <TextLink to="/experience">Full experience</TextLink>
          </Reveal>
          <RevealGroup className="divide-y divide-line border-y border-line">
            {experience.map((e) => (
              <RevealItem key={`${e.company}-${e.start}`}>
                <Link
                  to="/experience"
                  className="group grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-6"
                >
                  <div>
                    <p className="font-medium transition-colors group-hover:text-accent">{e.company}</p>
                    <p className="text-sm text-muted">{e.role}</p>
                  </div>
                  <p className="text-sm text-muted tabular-nums sm:text-right">{formatRange(e.start, e.end)}</p>
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Contact CTA */}
      <section ref={contactRef} id="contact" tabIndex={-1} className="outline-none pb-24 sm:pb-32" aria-labelledby="cta-heading">
        <Container>
          <Reveal className="theme-invert rounded-card bg-bg px-6 py-14 text-fg sm:px-14 sm:py-20">
            <div className="flex flex-col items-start gap-8 md:flex-row md:items-baseline-last md:justify-between">
              <div className="max-w-xl">
                <h2 id="cta-heading" className="text-heading">
                  Hiring for software or machine learning roles? Let’s talk.
                </h2>
                <p className="mt-4 text-muted">Send a message today. Email is the fastest way to reach me.</p>
              </div>
              <Link to="/contact" data-magnetic className="btn btn-primary btn-lg group shrink-0">
                Contact me today
                <ArrowRightIcon size={ICON.md} className="transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>

      <SectionScroller sections={HOME_SECTIONS} />
    </>
  );
}
