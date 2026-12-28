export const NAV_ITEMS = [
  { to: '/about', label: 'About' },
  { to: '/experience', label: 'Experience' },
  { to: '/projects', label: 'Projects' },
  { to: '/certifications', label: 'Certifications' },
  { to: '/contact', label: 'Contact' },
] as const;

/**
 * Sections of the home page for the side scroller, in page order.
 * To add one, add { id, label } here and put the same id on the section element.
 */
export const HOME_SECTIONS = [
  { id: 'about', label: 'About me' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
] as const;
