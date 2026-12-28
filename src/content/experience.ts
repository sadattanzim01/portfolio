import type { Experience } from './types.ts';

/** Displayed newest first (sorted by start date automatically). */
export const experience: Experience[] = [
  {
    company: 'Glendor',
    role: 'Machine Learning Intern',
    location: 'Draper, UT',
    start: '2026-09',
    end: '2026-12',
    highlights: [
      "Raised image recovery in a model inversion attack from 0 to 5 of 200 by fixing a collapsed decoder's loss function.",
      'Lifted fully white text pixels in a synthetic patient dataset from 14.7% to 100% by regenerating 2,000 images.',
      'Fixed 12 issues across 3 attack scripts by merging copy-pasted code into shared modules, with output verified identical.',
    ],
    tech: ['Python', 'Model Inversion Attacks', 'Synthetic Data', 'Privacy-Preserving ML', 'Federated Learning'],
  },
  {
    company: 'Simcoe Cosmetic Clinic',
    role: 'Web Developer & SEO Analyst',
    location: 'Barrie, ON',
    start: '2026-05',
    end: '2026-07',
    highlights: [
      'Optimized 14+ pages for local search by adding LocalBusiness schema and meta tags, then requesting indexing.',
      'Automated audits of 10+ live web pages by writing Python scripts that detect broken links and metadata defects.',
      'Caught exposed API keys for 5 live services in a client CRM by auditing its repo and escalating them for rotation.',
    ],
    tech: ['Python', 'SEO', 'Schema.org', 'Git'],
  },
  {
    company: 'Formula Electric Windsor',
    role: 'Embedded Software & Controls Team Member',
    location: 'Windsor, ON',
    start: '2025-10',
    end: 'present',
    highlights: [
      'Cut build time 30% by benchmarking Qt and LVGL embedded frameworks and recommending the better fit.',
      'Held 60 FPS on target Raspberry Pi hardware by validating GPU-accelerated rendering and documenting trade-offs.',
      'Resolved display-stack integration defects in embedded C/C++ by debugging the Qt and LVGL builds under test.',
    ],
    tech: ['C', 'C++', 'Qt', 'LVGL', 'Raspberry Pi'],
  },
  {
    company: 'University of Windsor AI Club',
    role: 'Project Coordinator',
    location: 'Windsor, ON',
    start: '2025-02',
    end: '2026-08',
    highlights: [
      'Designed and co-led a PyTorch workshop for 60 students, building a tabular classification model to 92% accuracy.',
      'Mentored beginners in Python, Git, and documentation practices, translating ML concepts for non-specialists.',
    ],
    tech: ['Python', 'PyTorch', 'Git'],
  },
];
