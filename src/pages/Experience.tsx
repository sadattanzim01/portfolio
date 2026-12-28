import { Container } from '../components/Container';
import { ExternalLink } from '../components/ExternalLink';
import { ArrowUpRightIcon } from '../components/icons';
import { PageHeader } from '../components/PageHeader';
import { Highlight, ICON } from '../components/ui';
import { Reveal } from '../components/Reveal';
import { TagList } from '../components/Tag';
import { experience } from '../lib/content';
import { formatRange } from '../lib/format';
import type { Experience as ExperienceEntry } from '../content/types';
import { useSection } from '../lib/sections';

export default function Experience() {

  return (
    <Container className="pb-24">
      <PageHeader title="Machine learning, embedded software, and web development">
        Internships, a Formula SAE engineering team, and student leadership, newest first.
      </PageHeader>

      <ol className="relative border-l border-line">
        {experience.map((e) => (
          <ExperienceItem key={`${e.company}-${e.start}`} e={e} />
        ))}
      </ol>
    </Container>
  );
}

function ExperienceItem({ e }: { e: ExperienceEntry }) {
  const ref = useSection<HTMLLIElement>(e.company);
  return (
    <li ref={ref} className="relative pb-14 pl-8 last:pb-0 sm:pl-12">
      {/* Dot centred on the role title's first line (title is text-xl/2xl, so offset in em of that size). */}
      <span
        className={`absolute -left-[5px] top-[0.55rem] size-[9px] rounded-full ring-4 ring-bg sm:top-[0.7rem] ${
          e.end === 'present' ? 'bg-accent' : 'bg-subtle'
        }`}
        aria-hidden="true"
      />
      {/* One text edge per entry: role, company, dates, bullets and tags all start at the same x. */}
      <Reveal className="max-w-3xl">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{e.role}</h2>
        <p className="mt-1 font-medium text-accent">
          {e.url ? (
            <ExternalLink href={e.url} className="link-underline inline-flex items-center gap-1">
              {e.company} <ArrowUpRightIcon size={ICON.sm} />
            </ExternalLink>
          ) : (
            e.company
          )}
        </p>
        <p className="mt-1 text-sm text-muted">
          <span className="font-medium text-fg tabular-nums">{formatRange(e.start, e.end)}</span> · {e.location}
        </p>
        <ul className="mt-5 space-y-2.5 text-muted">
          {e.highlights.map((h) => (
            <li key={h} className="flex gap-3 leading-relaxed">
              <span className="mt-[0.8em] h-px w-3 shrink-0 bg-subtle" aria-hidden="true" />
              <span className="text-pretty" data-cursor="text">
                <Highlight text={h} />
              </span>
            </li>
          ))}
        </ul>
        {e.tech && <TagList items={e.tech} className="mt-5" />}
      </Reveal>
    </li>
  );
}
