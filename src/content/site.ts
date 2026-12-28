import type { Education, SkillGroup } from './types.ts';

/** Identity, bio and skills. Used across the home, about and contact pages. */
export const site = {
  name: 'Sadat Tanzim',
  initials: 'ST',
  /** Header logo: a 96px square portrait made by scripts/generate-og.py --icons from assets/avatar-source.jpg, shown as a 32px circle. */
  avatar: '/images/avatar.webp',
  /**
   * Home hero photo, one per theme: crops of assets/hero-source.jpg (dark) and
   * assets/hero-light-source.jpg (light), 952w and 600w WebP made with cwebp. Decorative, so no alt.
   */
  heroImage: {
    width: 952,
    dark: { src: '/images/hero.webp', small: '/images/hero-600.webp' },
    light: { src: '/images/hero-light.webp', small: '/images/hero-light-600.webp' },
  },
  /**
   * Public URL of the deployed site, no trailing slash. Used for canonical links, Open Graph,
   * robots.txt and sitemap.xml. Update this when the custom domain is live.
   */
  url: 'https://sadattanzim.vercel.app',
  /** Default meta description (home page and fallback). */
  description:
    'Sadat Tanzim is a Computer Science student at the University of Windsor and former Machine Learning Intern at Glendor, building AI-powered tools and full-stack systems.',
  role: 'Software Engineer',
  location: 'Windsor, ON, Canada',
  headline: 'Software developer building automated workflows, scalable apps, and practical tools.',
  intro:
    'Computer Science student at the University of Windsor. Previously a Machine Learning Intern at Glendor, working on privacy-preserving machine learning.',
  /** Put the file at public/resume.pdf. */
  resume: '/resume.pdf',

  about: [
    "I’m a Computer Science (Honours) student at the University of Windsor with a minor in Math. I enjoy creating software which takes something tedious and makes it automatic (like an AI agent for reviewing PRs or an LLM pipeline to triage maintenance calls etc.).",
    "I am currently an Incoming Software Developer Intern at Nature Fresh Farms. Here I will be developing and maintaining internal tools and systems for a top North American Greenhouse grower. I was a Machine Learning intern from Sept-Dec 2026 at Glendor where I worked on privacy preserving ML by testing out model inversion attacks and what kind of synthetic patient data they ran on. I am also part of the Embedded Software & Controls team at Formula Electric Windsor.",
    'I like clean code and good docs and getting stuff out there that people can use.',
  ],
} as const;

export const education: Education[] = [
  {
    school: 'University of Windsor',
    degree: 'Bachelor of Computer Science, Honours (Minor in Mathematics)',
    location: 'Windsor, ON',
    start: '2024-09',
    end: 'present',
  },
];

export const skills: SkillGroup[] = [
  {
    label: 'Languages',
    items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'SQL', 'C', 'C++', 'PHP', 'HTML5', 'CSS3'],
  },
  {
    label: 'Frameworks',
    items: ['React', 'Node.js', 'Express', 'Spring Boot', 'Flask', 'PyTorch', 'scikit-learn', 'Bootstrap', 'jQuery'],
  },
  {
    label: 'Cloud & DevOps',
    items: ['Microsoft Azure', 'Google Cloud', 'Firebase', 'Docker', 'CI/CD', 'Vercel', 'Railway'],
  },
  {
    label: 'Databases & tools',
    items: ['PostgreSQL', 'MySQL', 'Git', 'GitHub', 'Postman', 'Linux', 'n8n'],
  },
];
