import { getLocalizedPath, UI, type Lang } from '../i18n/ui';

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
  repoUrl: 'https://github.com/danigonlinea/danigonlinea.github.io',
  handle: 'danigonlinea',
  role: 'Senior Software Engineer',
  company: 'Docplanner',
  location: 'Spain',
  locale: 'en_US',
  lang: 'en' as Lang,
  publicEmail: 'danigonlinea@gmail.com',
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
    label: 'Medium',
    href: 'https://medium.com/@danigonlinea',
    handle: '@danigonlinea',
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
    '@id': `${SITE.url}/#person`,
    name: SITE.name,
    url: new URL(getLocalizedPath('/', lang), SITE.url).href,
    jobTitle: SITE.role,
    email: SITE.publicEmail,
    worksFor: {
      '@type': 'Organization',
      name: SITE.company,
      url: 'https://www.docplanner.com',
    },
    homeLocation: {
      '@type': 'Country',
      name: copy.location,
    },
    description: copy.defaultDescription,
    sameAs: SOCIAL_LINKS.map((link) => link.href),
    knowsLanguage: ['en', 'es', 'de'],
    knowsAbout: [
      'Software Architecture',
      'Technical Project Management',
      'Cross-Team Technical Leadership',
      'Spec-Driven Development (SDD)',
      'Model Context Protocol (MCP)',
      'Claude Code',
      'AI Harness Engineering',
      'Context Engineering',
      'Design Systems',
      'Design Tokens',
      'TypeScript',
      'React',
      'Web Performance',
      lang === 'es'
        ? 'Accesibilidad web'
        : lang === 'de'
          ? 'Barrierefreiheit im Web'
          : 'Web accessibility',
      'Playwright E2E Testing',
      'GitHub Actions CI/CD',
    ],
  };
}
