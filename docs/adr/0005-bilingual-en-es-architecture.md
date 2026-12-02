# ADR 0005 — Bilingual English & Spanish Static Architecture

- **Status:** Accepted
- **Date:** 2026-11-29

## Context

Daniel requested full bilingual support (**English** and **Spanish**) across `danigonlinea.github.io` while keeping the site static, zero-JS-framework, accessible (WCAG 2.2 AA), SEO-clean, and easy to update weekly from his private knowledge vault via the `sync-toluria-vault` skill.

## Decision

1. **URL structure:** Enable Astro built-in i18n with `defaultLocale: 'en'`, `locales: ['en', 'es']`, and `prefixDefaultLocale: false`:
   - English starts at `/`. Spanish mirrors the published pages under `/es/`.
   - Directory links, canonical URLs, alternates, and sitemap entries end in a slash because GitHub Pages serves their `index.html` at that URL. RSS feeds retain the `.xml` path.
2. **Content Collections layout:** Split Markdown content into `src/content/work/{en,es}/<slug>.md` and `src/content/blog/{en,es}/<slug>.md` with matching `<slug>` names and `lang: z.enum(['en', 'es'])` validated by Zod in `src/content.config.ts`. Strip the leading `en/` or `es/` prefix when building routes so slugs remain identical across locales.
3. **Zero-duplication shared views:** Extract page layouts and styles into `src/views/*.astro` parameterized by `lang: 'en' | 'es'`, while keeping `src/pages/*.astro` and `src/pages/es/*.astro` as thin route entrypoints. Centralize shared UI strings and path mapping in `src/i18n/ui.ts`.
4. **Metadata & accessibility parity:**
   - Emit `<html lang="en">` / `<html lang="es">`, `<link rel="alternate" hreflang="en|es|x-default">`, localized `og:locale`, localized `Person` / `Article` JSON-LD, and localized `@astrojs/sitemap` alternates.
   - Provide a persistent, keyboard-accessible `ES` / `EN` language switch in `SiteHeader.astro` with ≥ 44px mobile touch targets and localized `aria-label`.
   - Maintain neutral, professional Spanish in all `/es/*` copy.
   - Run accessibility and reflow checks on representative pages in both languages as defined in [ADR 0002](0002-verification-first-testing-and-ci.md). Verify that the language switch opens the same article in each language.

## Consequences

- **Pros:** Zero runtime i18n bundle overhead, clean shareable URLs in both languages, strong SEO (`hreflang` + localized RSS), and single-place layout maintenance via `src/views/`.
- **Trade-offs:** Every new case study or blog post must ship as a paired `en/` + `es/` Markdown file (verify the pair during editorial review and vault sync).
