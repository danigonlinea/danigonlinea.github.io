import { UI, type Lang } from '../i18n/ui';

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
  external?: boolean;
}

export const SITE = {
  name: 'Daniel González',
  brandLine: 'Engineering beyond code.',
  supportingLine:
    'Building systems that enable people, teams, and AI agents to deliver better software.',
  titleTemplate: '%s — Daniel González',
  defaultDescription: UI.en.defaultDescription,
  url: 'https://danigonlinea.github.io',
  handle: 'danigonlinea',
  role: 'Senior Frontend Engineer',
  company: 'Docplanner',
  location: 'Spain',
  locale: 'en_US',
  lang: 'en' as Lang,
  // Set public email once Daniel confirms his preferred public address in CONTENT.md
  publicEmail: null as string | null,
} as const;

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'GitHub',
    href: 'https://github.com/danigonlinea',
    handle: '@danigonlinea',
    external: true,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/daniel-gonzalez-jimenez/',
    handle: 'daniel-gonzalez-jimenez',
    external: true,
  },
  {
    label: 'X',
    href: 'https://x.com/danigonlinea',
    handle: '@danigonlinea',
    external: true,
  },
];

export function getPersonJsonLd(lang: Lang = 'en') {
  const copy = UI[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE.name,
    url: lang === 'en' ? SITE.url : `${SITE.url}/es`,
    jobTitle: SITE.role,
    worksFor: {
      '@type': 'Organization',
      name: SITE.company,
    },
    homeLocation: {
      '@type': 'Country',
      name: copy.location,
    },
    description: copy.defaultDescription,
    sameAs: SOCIAL_LINKS.map((link) => link.href),
    knowsAbout: [
      'Frontend Architecture',
      'Design Systems',
      'Harness Engineering',
      'Context Engineering',
      'WCAG 2.2 AA Accessibility',
      'Technical Project Management',
      'Developer Experience',
      'CI/CD Automation',
      'Agentic Software Engineering',
    ],
  };
}
