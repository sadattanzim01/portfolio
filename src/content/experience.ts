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
      'Developed Python monitoring scripts auditing 10+ live web pages, detecting broken links and metadata defects.',
      'Optimized 14+ service pages with structured schema markup and metadata, improving search click-through rate.',
      'Migrated a React and Vite client portal into version control and recommended a higher-performance cloud server.',
      'Flagged exposed API credentials in a client CRM environment file and escalated remediation to stakeholders.',
    ],
    tech: ['Python', 'React', 'Vite', 'SEO', 'Schema.org', 'Git'],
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
