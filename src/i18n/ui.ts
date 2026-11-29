export type Lang = 'en' | 'es';

export const DEFAULT_LANG: Lang = 'en';

export function getAltLang(lang: Lang): Lang {
  return lang === 'en' ? 'es' : 'en';
}

export function stripLangFromId(id: string): string {
  return id.replace(/^(en|es)\//, '');
}

export function normalizePath(path: string): string {
  if (!path || path === '/' || path === '/index.html') return '/';
  const cleaned = path.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  return cleaned || '/';
}

export function getLocalizedPath(path: string, targetLang: Lang): string {
  const normalized = normalizePath(path);
  if (normalized === '/404' || normalized === '/404.html') {
    return targetLang === 'en' ? '/' : '/es';
  }
  const withoutEs =
    normalized === '/es' ? '/' : normalized.startsWith('/es/') ? normalized.slice(3) : normalized;

  if (targetLang === 'en') {
    return withoutEs;
  }
  return withoutEs === '/' ? '/es' : `/es${withoutEs}`;
}

export const UI = {
  en: {
    locale: 'en_US',
    altLocale: 'es_ES',
    rssHref: '/rss.xml',
    rssTitle: 'Daniel González — Blog & Work',
    skipToMain: 'Skip to main content',
    brandLine: 'Engineering beyond code.',
    supportingLine:
      'Building systems that enable people, teams, and AI agents to deliver better software.',
    defaultDescription:
      'Daniel González — Senior Frontend Engineer (TypeScript, React, Design Systems, Frontend Architecture, Web Performance & WCAG 2.2 AA). Remote EU (CET), English & Spanish. Online CV, RFCs/ADRs, harness & context engineering, and cross-team technical leadership.',
    location: 'Spain',
    navAriaLabel: 'Primary',
    nav: [
      { label: 'Work', href: '/work' },
      { label: 'Blog', href: '/blog' },
      { label: 'About', href: '/about' },
    ],
    theme: {
      lightLabel: 'Light',
      darkLabel: 'Dark',
      toLightAria: 'Switch to light theme',
      toDarkAria: 'Switch to dark theme',
    },
    langSwitch: {
      label: 'ES',
      ariaLabel: 'ES — Cambiar a español',
    },
    opensInNewTab: ' (opens in a new tab)',
    footer: {
      roleAt: 'at',
      navHeading: 'Navigation',
      home: 'Home',
      now: 'Now',
      rss: 'RSS Feed',
      elsewhereHeading: 'Elsewhere',
      email: 'Email',
      bottomLeft: 'Built with Astro · Self-hosted fonts · Zero third-party trackers',
      bottomRight: 'WCAG 2.2 AA target · Dark & Light themes · EN / ES',
    },
    categories: {
      'design-systems': 'Design Systems',
      'harness-context': 'Harness & Context Engineering',
      'agentic-workflows': 'Agentic Workflows',
      automation: 'Automation',
    } as Record<string, string>,
    practiceStatus: {
      established: 'established',
      experimental: 'experimental',
    } as Record<string, string>,
    outcomeLabels: {
      measured: 'measured',
      estimated: 'estimated',
      expected: 'expected',
    } as Record<string, string>,
  },
  es: {
    locale: 'es_ES',
    altLocale: 'en_US',
    rssHref: '/es/rss.xml',
    rssTitle: 'Daniel González — Blog y Proyectos',
    skipToMain: 'Saltar al contenido principal',
    brandLine: 'Ingeniería más allá del código.',
    supportingLine:
      'Diseñando sistemas que permiten a personas, equipos y agentes de IA entregar mejor software.',
    defaultDescription:
      'Daniel González — Senior Frontend Engineer (TypeScript, React, Sistemas de Diseño, Arquitectura Frontend, Rendimiento Web y WCAG 2.2 AA). Remoto UE (CET), inglés y español. Currículum online, RFCs/ADRs, harness y context engineering y liderazgo técnico entre equipos.',
    location: 'España',
    navAriaLabel: 'Navegación principal',
    nav: [
      { label: 'Proyectos', href: '/es/work' },
      { label: 'Blog', href: '/es/blog' },
      { label: 'Sobre mí', href: '/es/about' },
    ],
    theme: {
      lightLabel: 'Claro',
      darkLabel: 'Oscuro',
      toLightAria: 'Cambiar a tema claro',
      toDarkAria: 'Cambiar a tema oscuro',
    },
    langSwitch: {
      label: 'EN',
      ariaLabel: 'EN — Switch to English',
    },
    opensInNewTab: ' (se abre en una nueva pestaña)',
    footer: {
      roleAt: 'en',
      navHeading: 'Navegación',
      home: 'Inicio',
      now: 'Ahora',
      rss: 'Feed RSS',
      elsewhereHeading: 'Perfiles',
      email: 'Correo',
      bottomLeft: 'Construido con Astro · Fuentes autoalojadas · Sin rastreadores de terceros',
      bottomRight: 'Objetivo WCAG 2.2 AA · Temas oscuro y claro · EN / ES',
    },
    categories: {
      'design-systems': 'Sistemas de diseño',
      'harness-context': 'Harness y Context Engineering',
      'agentic-workflows': 'Flujos agénticos',
      automation: 'Automatización',
    } as Record<string, string>,
    practiceStatus: {
      established: 'consolidado',
      experimental: 'experimental',
    } as Record<string, string>,
    outcomeLabels: {
      measured: 'medido',
      estimated: 'estimado',
      expected: 'esperado',
    } as Record<string, string>,
  },
} as const;
