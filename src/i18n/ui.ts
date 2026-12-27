export const LANGUAGES = ['en', 'es', 'de'] as const;

export type Lang = (typeof LANGUAGES)[number];

export const DEFAULT_LANG: Lang = 'en';

export function getAltLangs(lang: Lang): Lang[] {
  return LANGUAGES.filter((candidate) => candidate !== lang);
}

export function stripLangFromId(id: string): string {
  const prefix = LANGUAGES.find((lang) => id.startsWith(`${lang}/`));
  return prefix ? id.slice(prefix.length + 1) : id;
}

export function normalizePath(path: string): string {
  if (!path || path === '/' || path === '/index.html') return '/';
  const cleaned = path.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  return cleaned || '/';
}

export function getLocalizedPath(path: string, targetLang: Lang): string {
  const normalized = normalizePath(path);
  if (normalized === '/404' || normalized === '/404.html') {
    return targetLang === DEFAULT_LANG ? '/' : `/${targetLang}/`;
  }

  let base = normalized;
  for (const lang of LANGUAGES) {
    if (lang === DEFAULT_LANG) continue;
    if (base === `/${lang}`) {
      base = '/';
    } else if (base.startsWith(`/${lang}/`)) {
      base = base.slice(lang.length + 1);
    }
  }

  const localized =
    targetLang === DEFAULT_LANG ? base : base === '/' ? `/${targetLang}/` : `/${targetLang}${base}`;
  return localized.endsWith('/') ? localized : `${localized}/`;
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
      'Daniel González — Senior Software Engineer focused on software architecture, design systems, accessibility, verification and AI harness engineering. Spain.',
    homeTitle: 'Daniel González — Senior Software Engineer, Architecture, AI',
    location: 'Spain',
    navAriaLabel: 'Primary',
    nav: [
      { label: 'Experience', href: '/#experience' },
      { label: 'Work', href: '/work/' },
      { label: 'Blog', href: '/#blog' },
      { label: 'About', href: '/about/' },
    ],
    theme: {
      lightLabel: 'Light',
      darkLabel: 'Dark',
      toLightAria: 'Switch to light theme',
      toDarkAria: 'Switch to dark theme',
    },
    langSwitch: {
      code: 'EN',
      name: 'English',
      ariaLabel: 'EN — Switch to English',
    },
    opensInNewTab: ' (opens in a new tab)',
    footer: {
      locationAndLanguages: 'Spain · English, Spanish & German',
      navHeading: 'Navigation',
      home: 'Home',
      allBlog: 'All blog posts',
      allBlogHref: '/blog/',
      rss: 'RSS Feed',
      elsewhereHeading: 'Elsewhere',
      email: 'Email',
      bottomLeft: 'Built with Astro · Self-hosted fonts',
      bottomRight: 'Web accessibility · Dark & Light themes · EN / ES / DE',
    },
    categories: {
      'design-systems': 'Design Systems',
      'harness-context': 'AI tools',
      'agentic-workflows': 'Working with AI',
      automation: 'Automation',
    } as Record<string, string>,
    practiceStatus: {
      established: 'established',
      experimental: 'experimental',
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
      'Daniel González — Senior Software Engineer centrado en arquitectura, sistemas de diseño, accesibilidad, verificación y harness engineering con IA. España.',
    homeTitle: 'Daniel González — Senior Software Engineer, Arquitectura, IA',
    location: 'España',
    navAriaLabel: 'Navegación principal',
    nav: [
      { label: 'Experiencia', href: '/es/#experience' },
      { label: 'Proyectos', href: '/es/work/' },
      { label: 'Blog', href: '/es/#blog' },
      { label: 'Sobre mí', href: '/es/about/' },
    ],
    theme: {
      lightLabel: 'Claro',
      darkLabel: 'Oscuro',
      toLightAria: 'Cambiar a tema claro',
      toDarkAria: 'Cambiar a tema oscuro',
    },
    langSwitch: {
      code: 'ES',
      name: 'Español',
      ariaLabel: 'ES — Cambiar a español',
    },
    opensInNewTab: ' (se abre en una nueva pestaña)',
    footer: {
      locationAndLanguages: 'España · Inglés, español y alemán',
      navHeading: 'Navegación',
      home: 'Inicio',
      allBlog: 'Todos los artículos',
      allBlogHref: '/es/blog/',
      rss: 'Feed RSS',
      elsewhereHeading: 'Perfiles',
      email: 'Correo',
      bottomLeft: 'Construido con Astro · Fuentes autoalojadas',
      bottomRight: 'Accesibilidad web · Temas oscuro y claro · EN / ES / DE',
    },
    categories: {
      'design-systems': 'Sistemas de diseño',
      'harness-context': 'Herramientas de IA',
      'agentic-workflows': 'Trabajo con IA',
      automation: 'Automatización',
    } as Record<string, string>,
    practiceStatus: {
      established: 'consolidado',
      experimental: 'experimental',
    } as Record<string, string>,
  },
  de: {
    locale: 'de_DE',
    altLocale: 'en_US',
    rssHref: '/de/rss.xml',
    rssTitle: 'Daniel González — Blog & Projekte',
    skipToMain: 'Zum Hauptinhalt springen',
    brandLine: 'Engineering über den Code hinaus.',
    supportingLine:
      'Systeme bauen, mit denen Menschen, Teams und KI-Agenten bessere Software liefern.',
    defaultDescription:
      'Daniel González — Senior Software Engineer für Architektur, Designsysteme, Barrierefreiheit, Verifikation und KI-Harness-Engineering. Spanien.',
    homeTitle: 'Daniel González — Senior Software Engineer, Architektur, KI',
    location: 'Spanien',
    navAriaLabel: 'Hauptnavigation',
    nav: [
      { label: 'Erfahrung', href: '/de/#experience' },
      { label: 'Projekte', href: '/de/work/' },
      { label: 'Blog', href: '/de/#blog' },
      { label: 'Über mich', href: '/de/about/' },
    ],
    theme: {
      lightLabel: 'Hell',
      darkLabel: 'Dunkel',
      toLightAria: 'Hell — Theme aktivieren',
      toDarkAria: 'Dunkel — Theme aktivieren',
    },
    langSwitch: {
      code: 'DE',
      name: 'Deutsch',
      ariaLabel: 'DE — Zu Deutsch wechseln',
    },
    opensInNewTab: ' (öffnet in einem neuen Tab)',
    footer: {
      locationAndLanguages: 'Spanien · Englisch, Spanisch & Deutsch',
      navHeading: 'Navigation',
      home: 'Startseite',
      allBlog: 'Alle Blogartikel',
      allBlogHref: '/de/blog/',
      rss: 'RSS-Feed',
      elsewhereHeading: 'Profile',
      email: 'E-Mail',
      bottomLeft: 'Erstellt mit Astro · Selbst gehostete Schriften',
      bottomRight: 'Barrierefreiheit · Dunkles & helles Theme · EN / ES / DE',
    },
    categories: {
      'design-systems': 'Designsysteme',
      'harness-context': 'KI-Werkzeuge',
      'agentic-workflows': 'Arbeit mit KI',
      automation: 'Automatisierung',
    } as Record<string, string>,
    practiceStatus: {
      established: 'etabliert',
      experimental: 'experimentell',
    } as Record<string, string>,
  },
} as const;
