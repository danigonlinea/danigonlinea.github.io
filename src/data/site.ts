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
  repoUrl: 'https://github.com/danigonlinea/danigonlinea.github.io',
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

export const PUBLIC_ADRS = [
  {
    id: '0001',
    file: '0001-astro-static-architecture.md',
    en: 'Astro static architecture over client-heavy SPA',
    es: 'Arquitectura estática en Astro frente a SPA pesada en cliente',
  },
  {
    id: '0002',
    file: '0002-verification-first-testing-and-ci.md',
    en: 'Behavioral/E2E Playwright & axe gates over unit tests',
    es: 'Puertas de comportamiento/E2E con Playwright y axe frente a tests unitarios',
  },
  {
    id: '0003',
    file: '0003-three-tier-tokens-and-dual-theme-system.md',
    en: 'Three-tier tokens, two-stroke WCAG 1.4.11 borders & dual theme',
    es: 'Tokens en tres capas, bordes WCAG 1.4.11 en dos niveles y tema dual',
  },
  {
    id: '0004',
    file: '0004-personal-cv-and-blog-ia.md',
    en: 'Personal CV + technical blog IA refactor (removing consultancy framing)',
    es: 'Refactor de IA a currículum online + blog técnico (eliminando enfoque de consultora)',
  },
  {
    id: '0005',
    file: '0005-bilingual-en-es-architecture.md',
    en: 'Static bilingual EN/ES routing with hreflang & shared views',
    es: 'Enrutado estático bilingüe EN/ES con hreflang y vistas compartidas',
  },
] as const;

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
    knowsLanguage: ['en', 'es'],
    knowsAbout: [
      'TypeScript',
      'React',
      'Frontend Architecture',
      'Design Systems',
      'Web Performance',
      'Core Web Vitals',
      'WCAG 2.2 AA Accessibility',
      'Technical Strategy & RFCs',
      'Architecture Decision Records (ADRs)',
      'Developer Experience (DevEx)',
      'CI/CD Automation',
      'Playwright Behavioral & E2E Testing',
      'Harness Engineering',
      'Context Engineering',
      'Cross-Team Technical Leadership',
    ],
  };
}
