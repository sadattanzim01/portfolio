import { useSearchParams } from 'react-router';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import type { ProjectType } from '../content/types';
import { Container } from '../components/Container';
import { EmptyState } from '../components/EmptyState';
import { AwardIcon } from '../components/icons';
import { PageHeader } from '../components/PageHeader';
import { ICON } from '../components/ui';
import { ProjectCard } from '../components/ProjectCard';
import { PROJECT_TYPE_LABEL, projects } from '../lib/content';
import { ease } from '../lib/motion';

type Filter = 'all' | ProjectType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'personal', label: PROJECT_TYPE_LABEL.personal },
  { value: 'hackathon', label: PROJECT_TYPE_LABEL.hackathon },
];

function parseFilter(value: string | null): Filter {
  return value === 'personal' || value === 'hackathon' ? value : 'all';
}

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const filter = parseFilter(params.get('type'));
  const visible = filter === 'all' ? projects : projects.filter((p) => p.type === filter);
  const count = (f: Filter) => (f === 'all' ? projects.length : projects.filter((p) => p.type === f).length);

  return (
    <Container className="pb-24">
      <PageHeader title="AI agents, LLM pipelines, and full-stack apps">
        {projects.length} projects, from an AI code reviewer that comments on pull requests to an interplanetary route
        planner. Filter by personal builds or hackathons.
      </PageHeader>

      <LayoutGroup>
        {/* Toggle buttons (aria-pressed), not tabs: tabs imply arrow-key navigation and a tabpanel. */}
        <div role="group" aria-label="Filter projects" className="inline-flex rounded-full border border-line bg-surface p-1">
          {FILTERS.map((f) => {
            const active = f.value === filter;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={active}
                aria-controls="project-grid"
                onClick={() => setParams(f.value === 'all' ? {} : { type: f.value }, { replace: true, preventScrollReset: true })}
                className={`relative whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm min-[360px]:px-5 transition-colors ${
                  active ? 'text-bg' : 'text-muted hover:text-fg'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full bg-fg"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="relative">
                  {f.label} <span className="ml-0.5 text-xs font-semibold tabular-nums">{count(f.value)}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* The whole result set fades out, then the new set fades in, as one group: individual cards
            never cross-fade over each other. */}
        <div id="project-grid" aria-live="polite" className="mt-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={filter}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease } }}
              exit={{ opacity: 0, transition: { duration: 0.12, ease: 'easeIn' } }}
            >
              {visible.length === 0 ? (
                <EmptyState icon={<AwardIcon size={ICON.lg} />} title={`No ${PROJECT_TYPE_LABEL[filter as ProjectType].toLowerCase()} projects yet`}>
                  New builds are on the way. In the meantime, have a look at the other projects.
                </EmptyState>
              ) : (
                <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {visible.map((p, i) => (
                    <li key={p.slug}>
                      <ProjectCard project={p} headingLevel={2} priority={i === 0 ? 'high' : false} />
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </Container>
  );
}
